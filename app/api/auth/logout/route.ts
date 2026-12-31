import { NextRequest, NextResponse } from 'next/server';
import {
  buildClearSessionCookieHeader,
  logSuspiciousActivity,
} from '@/lib/authDb';
import { getClientIp, isSameOriginOrCustomHeader } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginOrCustomHeader(req)) {
    await logSuspiciousActivity('Cross-site logout blocked', getClientIp(req));
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 }
    );
  }

  const res = NextResponse.json({ authenticated: false });
  res.headers.set('Set-Cookie', buildClearSessionCookieHeader());
  return res;
}
