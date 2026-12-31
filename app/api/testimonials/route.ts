import { NextRequest, NextResponse } from 'next/server';
import {
  readTestimonialsDb,
  insertTestimonial,
  updateTestimonial,
  removeTestimonial,
  computeRatingStats,
  TestimonialItem,
} from '@/lib/testimonialsDb';
import { requireAdminAuth, logSuspiciousActivity } from '@/lib/authDb';
import {
  isSafeMediaUrl,
  sanitizeSingleLineText,
  sanitizeTextInput,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

function clampRating(value: unknown): number {
  const parsed = Math.round(Number(value));
  if (Number.isNaN(parsed)) return 5;
  return Math.min(5, Math.max(1, parsed));
}

export async function GET() {
  try {
    const db = await readTestimonialsDb();
    const stats = computeRatingStats(db.items);
    return NextResponse.json({
      items: db.items,
      ...stats,
    });
  } catch (error) {
    console.error('Failed to read testimonials database:', error);
    return NextResponse.json(
      { error: 'Failed to load testimonials' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'testimonials');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Testimonials.' }, { status: 403 });
    }
    const body = await req.json();
    const rating = clampRating(body.rating);
    const description = sanitizeTextInput(body.description, 600);
    const name = sanitizeSingleLineText(body.name, 100);
    const companyRaw = sanitizeSingleLineText(body.company, 100);
    const imageUrl = String(body.imageUrl ?? '').trim();

    if (!description || !name || !imageUrl) {
      return NextResponse.json(
        { error: 'Rating, description, client name, and image are required.' },
        { status: 400 }
      );
    }

    if (!isSafeMediaUrl(imageUrl)) {
      await logSuspiciousActivity('Unsafe testimonial imageUrl blocked', auth.username || '');
      return NextResponse.json(
        { error: 'Image URL must be a valid relative path or http/https URL.' },
        { status: 400 }
      );
    }

    const newItem: TestimonialItem = {
      id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      rating,
      description,
      name,
      ...(companyRaw ? { company: companyRaw } : {}),
      imageUrl,
      createdAt: new Date().toISOString(),
    };

    const db = await insertTestimonial(newItem);
    const stats = computeRatingStats(db.items);
    return NextResponse.json(
      { item: newItem, items: db.items, ...stats },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to create testimonial' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'testimonials');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Testimonials.' }, { status: 403 });
    }
    const body = await req.json();
    const id = String(body.id ?? '').trim();

    if (!id) {
      return NextResponse.json(
        { error: 'Testimonial ID is required.' },
        { status: 400 }
      );
    }

    const patch: Partial<Omit<TestimonialItem, 'id' | 'createdAt'>> = {};
    if (body.rating !== undefined) patch.rating = clampRating(body.rating);
    if (body.description !== undefined)
      patch.description = sanitizeTextInput(body.description, 600);
    if (body.name !== undefined)
      patch.name = sanitizeSingleLineText(body.name, 100);
    if (body.company !== undefined)
      patch.company = sanitizeSingleLineText(body.company, 100);
    if (body.imageUrl !== undefined) {
      const nextImageUrl = String(body.imageUrl).trim();
      if (!isSafeMediaUrl(nextImageUrl)) {
        await logSuspiciousActivity('Unsafe testimonial imageUrl blocked', auth.username || '');
        return NextResponse.json(
          { error: 'Image URL must be a valid relative path or http/https URL.' },
          { status: 400 }
        );
      }
      patch.imageUrl = nextImageUrl;
    }

    const { item, db } = await updateTestimonial(id, patch);
    if (!item) {
      return NextResponse.json(
        { error: 'Testimonial not found.' },
        { status: 404 }
      );
    }

    const stats = computeRatingStats(db.items);
    return NextResponse.json({ item, items: db.items, ...stats });
  } catch (error) {
    console.error('Failed to update testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to update testimonial' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'testimonials');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Testimonials.' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id')?.trim();

    if (!id) {
      return NextResponse.json(
        { error: 'Testimonial ID is required.' },
        { status: 400 }
      );
    }

    const { deleted, db } = await removeTestimonial(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Testimonial not found.' },
        { status: 404 }
      );
    }

    const stats = computeRatingStats(db.items);
    return NextResponse.json({ deletedId: id, items: db.items, ...stats });
  } catch (error) {
    console.error('Failed to delete testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to delete testimonial' },
      { status: 500 }
    );
  }
}
