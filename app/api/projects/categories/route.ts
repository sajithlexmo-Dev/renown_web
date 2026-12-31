import { NextRequest, NextResponse } from 'next/server';
import {
  insertProjectCategory,
  removeProjectCategory,
  createProjectSlug,
} from '@/lib/projectsDb';
import { requireAdminAuth } from '@/lib/authDb';
import { getClientIp, sanitizeSingleLineText } from '@/lib/security';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Projects.' }, { status: 403 });
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `admin-pcat:${auth.userId || ip}`,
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
    const name = sanitizeSingleLineText(body.name, 80);
    if (!name) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    const category = {
      id: `pcat-${createProjectSlug(name)}-${Date.now().toString(36)}`,
      name,
      createdAt: new Date().toISOString(),
    };

    const { duplicate, db } = await insertProjectCategory(category);
    if (duplicate) {
      return NextResponse.json(
        { error: 'Category already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json({ category, db }, { status: 201 });
  } catch (error) {
    console.error('Failed to create project category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Projects.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json(
        { error: 'Category ID is required' },
        { status: 400 }
      );
    }

    const { deleted, db } = await removeProjectCategory(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, db });
  } catch (error) {
    console.error('Failed to delete project category:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}
