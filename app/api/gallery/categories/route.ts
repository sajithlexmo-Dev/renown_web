import { NextRequest, NextResponse } from 'next/server';
import {
  readGalleryDb,
  insertGalleryCategory,
  removeGalleryCategory,
  GalleryCategory,
} from '@/lib/galleryDb';
import { requireAdminAuth } from '@/lib/authDb';
import { getClientIp, sanitizeSingleLineText } from '@/lib/security';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await readGalleryDb();
    return NextResponse.json({ categories: db.categories });
  } catch (error) {
    console.error('Failed to read categories:', error);
    return NextResponse.json(
      { error: 'Failed to load categories' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'gallery');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Our Gallery.' }, { status: 403 });
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `admin-gcat:${auth.userId || ip}`,
      RATE_LIMITS.adminMutation.maxRequests,
      RATE_LIMITS.adminMutation.windowMs
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before trying again.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const name = sanitizeSingleLineText(body.name, 60);

    if (!name) {
      return NextResponse.json(
        { error: 'Category name is required.' },
        { status: 400 }
      );
    }

    const newCategory: GalleryCategory = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      createdAt: new Date().toISOString(),
    };

    const { duplicate, db } = await insertGalleryCategory(newCategory);
    if (duplicate) {
      return NextResponse.json(
        { error: 'This category already exists.' },
        { status: 409 }
      );
    }

    return NextResponse.json({ category: newCategory, db }, { status: 201 });
  } catch (error) {
    console.error('Failed to create category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'gallery');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Our Gallery.' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id')?.trim();

    if (!id) {
      return NextResponse.json(
        { error: 'Category ID is required.' },
        { status: 400 }
      );
    }

    const { deleted, db } = await removeGalleryCategory(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Category not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: id, db });
  } catch (error) {
    console.error('Failed to delete category:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}
