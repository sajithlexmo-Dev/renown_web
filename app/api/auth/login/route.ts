import { NextRequest, NextResponse } from 'next/server';
import {
  verifyAdminCredentials,
  createSessionToken,
  buildSessionCookieHeader,
  readAuthDb,
  isEnvPasscodeConfigured,
  logSuspiciousActivity,
} from '@/lib/authDb';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import { getClientIp, isSameOriginOrCustomHeader } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    if (!isSameOriginOrCustomHeader(req)) {
      await logSuspiciousActivity('Cross-site login blocked', getClientIp(req));
      return NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(
      `login:ip:${ip}`,
      RATE_LIMITS.login.maxRequests,
      RATE_LIMITS.login.windowMs
    );
    if (!ipLimit.allowed) {
      await logSuspiciousActivity('Login rate limit exceeded', ip);
      return NextResponse.json(
        {
          error:
            'Too many sign-in attempts. Please wait before trying again.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    const db = await readAuthDb();
    if (!isEnvPasscodeConfigured() && db.users.length === 0) {
      return NextResponse.json(
        { error: 'Admin account setup has not been completed yet.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const username = String(body.username ?? '').trim().slice(0, 80);
    const password = String(body.password ?? '');
    const rememberMe = Boolean(body.rememberMe);

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const userLimit = checkRateLimit(
      `login:acct:${ip}:${username.toLowerCase()}`,
      RATE_LIMITS.login.maxRequests,
      RATE_LIMITS.login.windowMs
    );
    if (!userLimit.allowed) {
      await logSuspiciousActivity('Account login rate limit', username);
      return NextResponse.json(
        {
          error:
            'Too many sign-in attempts for this account. Please try again later.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(userLimit.retryAfterSeconds) },
        }
      );
    }

    const result = await verifyAdminCredentials(username, password);
    if (result.inactive) {
      await logSuspiciousActivity('Inactive account sign-in blocked', username);
      return NextResponse.json(
        {
          error:
            'This user account is currently inactive. Please contact an administrator.',
        },
        { status: 403 }
      );
    }

    if (!result.valid) {
      return NextResponse.json(
        { error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const { token, maxAgeSeconds, expiresAt } = createSessionToken(
      result.username,
      result.tokenVersion,
      rememberMe,
      result.role,
      result.userId
    );

    const res = NextResponse.json({
      authenticated: true,
      userId: result.userId || null,
      username: result.username,
      role: result.role,
      pageAccess: result.pageAccess,
      token,
      expiresAt,
    });
    res.headers.set('Set-Cookie', buildSessionCookieHeader(token, maxAgeSeconds));
    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed.' },
      { status: 500 }
    );
  }
}
