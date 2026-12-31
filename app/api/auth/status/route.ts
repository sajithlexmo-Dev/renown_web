import { NextRequest, NextResponse } from 'next/server';
import {
  readAuthDb,
  isEnvPasscodeConfigured,
  requireAdminAuth,
  getActivePortalLoginSlug,
} from '@/lib/authDb';
import { isSupabaseConfigured } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const db = await readAuthDb();
    const envManaged = isEnvPasscodeConfigured();
    const needsSetup = !envManaged && db.users.length === 0;
    const session = await requireAdminAuth(req);
    const storageMode = isSupabaseConfigured() ? 'supabase' : 'local';
    const loginSlug = session.authenticated
      ? await getActivePortalLoginSlug()
      : null;

    return NextResponse.json({
      authenticated: session.authenticated,
      userId: session.userId || null,
      username: session.username || null,
      role: session.role || null,
      pageAccess: session.authenticated ? session.pageAccess : null,
      needsSetup,
      envManaged,
      storageMode,
      loginSlug,
    });
  } catch (error) {
    console.error('Auth status error:', error);
    return NextResponse.json(
      { error: 'Unable to check authentication status' },
      { status: 500 }
    );
  }
}
