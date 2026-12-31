import { NextRequest, NextResponse } from 'next/server';
import {
  requireAdminAuth,
  getPageAccessInDb,
  savePageAccessInDb,
} from '@/lib/authDb';
import {
  ADMIN_PAGE_DEFINITIONS,
  DEFAULT_USER_PAGE_ACCESS,
  normalizePageAccess,
} from '@/lib/accessControlShared';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pageAccess = await getPageAccessInDb();
    return NextResponse.json({
      pageAccess,
      pages: ADMIN_PAGE_DEFINITIONS,
      role: auth.role,
    });
  } catch (error) {
    console.error('Get access control error:', error);
    return NextResponse.json(
      { error: 'Failed to load access control settings.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'accessControl');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized || auth.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only an Administrator can modify Access Control settings.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const incoming = body?.resetDefaults
      ? DEFAULT_USER_PAGE_ACCESS
      : body?.pageAccess;

    if (!incoming || typeof incoming !== 'object') {
      return NextResponse.json(
        { error: 'Invalid page access payload.' },
        { status: 400 }
      );
    }

    const normalized = normalizePageAccess(
      incoming as Partial<Record<string, unknown>>
    );
    const saved = await savePageAccessInDb(normalized);

    return NextResponse.json({
      saved: true,
      pageAccess: saved,
    });
  } catch (error) {
    console.error('Save access control error:', error);
    return NextResponse.json(
      { error: 'Failed to save access control settings.' },
      { status: 500 }
    );
  }
}
