import { NextRequest, NextResponse } from 'next/server';
import {
  readGalleryDb,
  insertGalleryItem,
  updateGalleryItem,
  removeGalleryItem,
  GalleryItem,
} from '@/lib/galleryDb';
import { requireAdminAuth, logSuspiciousActivity } from '@/lib/authDb';
import {
  isSafeMediaUrl,
  sanitizeSingleLineText,
  sanitizeTextInput,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await readGalleryDb();
    return NextResponse.json(db);
  } catch (error) {
    console.error('Failed to read gallery database:', error);
    return NextResponse.json(
      { error: 'Failed to load gallery items' },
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
    const body = await req.json();
    const headline = sanitizeSingleLineText(body.headline, 120);
    const description = sanitizeTextInput(body.description, 500);
    const year =
      sanitizeSingleLineText(body.year, 10) ||
      new Date().getFullYear().toString();
    const category = sanitizeSingleLineText(body.category, 60);
    const imageUrl = String(body.imageUrl ?? '').trim();

    if (!headline || !description || !category || !imageUrl) {
      return NextResponse.json(
        { error: 'Headline, description, category, and image are required.' },
        { status: 400 }
      );
    }

    if (!isSafeMediaUrl(imageUrl)) {
      await logSuspiciousActivity('Unsafe gallery imageUrl blocked', auth.username || '');
      return NextResponse.json(
        { error: 'Image URL must be a valid relative path or http/https URL.' },
        { status: 400 }
      );
    }

    const newItem: GalleryItem = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      headline,
      description,
      year,
      category,
      imageUrl,
      createdAt: new Date().toISOString(),
    };

    const db = await insertGalleryItem(newItem);
    return NextResponse.json({ item: newItem, db }, { status: 201 });
  } catch (error) {
    console.error('Failed to create gallery item:', error);
    return NextResponse.json(
      { error: 'Failed to create gallery item' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'gallery');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Our Gallery.' }, { status: 403 });
    }
    const body = await req.json();
    const id = String(body.id ?? '').trim();

    if (!id) {
      return NextResponse.json(
        { error: 'Item ID is required.' },
        { status: 400 }
      );
    }

    const patch: Partial<Omit<GalleryItem, 'id' | 'createdAt'>> = {};
    if (body.headline !== undefined)
      patch.headline = sanitizeSingleLineText(body.headline, 120);
    if (body.description !== undefined)
      patch.description = sanitizeTextInput(body.description, 500);
    if (body.year !== undefined)
      patch.year = sanitizeSingleLineText(body.year, 10);
    if (body.category !== undefined)
      patch.category = sanitizeSingleLineText(body.category, 60);
    if (body.imageUrl !== undefined) {
      const nextImageUrl = String(body.imageUrl).trim();
      if (!isSafeMediaUrl(nextImageUrl)) {
        await logSuspiciousActivity('Unsafe gallery imageUrl blocked', auth.username || '');
        return NextResponse.json(
          { error: 'Image URL must be a valid relative path or http/https URL.' },
          { status: 400 }
        );
      }
      patch.imageUrl = nextImageUrl;
    }

    const { item, db } = await updateGalleryItem(id, patch);
    if (!item) {
      return NextResponse.json(
        { error: 'Gallery item not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ item, db });
  } catch (error) {
    console.error('Failed to update gallery item:', error);
    return NextResponse.json(
      { error: 'Failed to update gallery item' },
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
        { error: 'Item ID is required.' },
        { status: 400 }
      );
    }

    const { deleted, db } = await removeGalleryItem(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Gallery item not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: id, db });
  } catch (error) {
    console.error('Failed to delete gallery item:', error);
    return NextResponse.json(
      { error: 'Failed to delete gallery item' },
      { status: 500 }
    );
  }
}
