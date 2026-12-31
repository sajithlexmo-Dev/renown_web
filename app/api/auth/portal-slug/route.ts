import { NextRequest, NextResponse } from 'next/server';
import {
  requireAdminAuth,
  isValidPortalSlug,
  savePortalLoginSlug,
  getActivePortalLoginSlug,
} from '@/lib/authDb';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'security');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for Portal Security.' },
        { status: 403 }
      );
    }

    if (process.env.ADMIN_LOGIN_SLUG?.trim()) {
      return NextResponse.json(
        {
          error:
            'Portal URL slug is locked by the ADMIN_LOGIN_SLUG server secret.',
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const rawSlug = String(body.loginSlug ?? '').trim().toLowerCase();

    if (!isValidPortalSlug(rawSlug)) {
      return NextResponse.json(
        {
          error:
            'Slug must be 5–50 characters using lowercase letters, numbers, and hyphens, and cannot match public routes.',
        },
        { status: 400 }
      );
    }

    const saved = await savePortalLoginSlug(rawSlug);
    const activeSlug = await getActivePortalLoginSlug();

    return NextResponse.json({
      loginSlug: saved || activeSlug,
    });
  } catch (error) {
    console.error('Portal slug update error:', error);
    return NextResponse.json(
      { error: 'Failed to update portal login URL.' },
      { status: 500 }
    );
  }
}
