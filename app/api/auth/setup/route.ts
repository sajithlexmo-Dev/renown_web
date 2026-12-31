import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  readAuthDb,
  createAdminUserInDb,
  getActivePortalLoginSlug,
  isValidPortalSlug,
  isEnvPasscodeConfigured,
  hashSecret,
  generateRecoveryCode,
  createSessionToken,
  buildSessionCookieHeader,
  logSuspiciousActivity,
  AuthUser,
} from '@/lib/authDb';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import { getClientIp, isSameOriginOrCustomHeader } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    if (!isSameOriginOrCustomHeader(req)) {
      await logSuspiciousActivity('Cross-site setup blocked', getClientIp(req));
      return NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `setup:${ip}`,
      RATE_LIMITS.setup.maxRequests,
      RATE_LIMITS.setup.windowMs
    );
    if (!limit.allowed) {
      await logSuspiciousActivity('Setup rate limit exceeded', ip);
      return NextResponse.json(
        { error: 'Too many setup attempts. Please wait and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    if (isEnvPasscodeConfigured()) {
      return NextResponse.json(
        { error: 'Admin setup is managed via server environment secrets.' },
        { status: 403 }
      );
    }

    const db = await readAuthDb();
    if (db.users.length > 0) {
      return NextResponse.json(
        { error: 'Admin account has already been claimed.' },
        { status: 409 }
      );
    }

    const body = await req.json();
    const username = String(body.username ?? '').trim();
    const password = String(body.password ?? '');
    const requestedSlug = String(body.loginSlug ?? '').trim().toLowerCase();

    if (username.length < 3 || username.length > 60) {
      return NextResponse.json(
        { error: 'Username must be between 3 and 60 characters.' },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
      return NextResponse.json(
        {
          error:
            'Username can only contain letters, numbers, dots, underscores, and hyphens.',
        },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    let resolvedSlug = await getActivePortalLoginSlug();
    if (requestedSlug) {
      if (!isValidPortalSlug(requestedSlug)) {
        return NextResponse.json(
          {
            error:
              'Login URL slug must be 5–50 characters (lowercase letters, numbers, hyphens) and cannot use reserved public page names.',
          },
          { status: 400 }
        );
      }
      resolvedSlug = requestedSlug;
    }

    const { hash: passwordHash, salt: passwordSalt } = hashSecret(password);
    const recoveryCode = generateRecoveryCode();
    const { hash: recoveryCodeHash, salt: recoveryCodeSalt } =
      hashSecret(recoveryCode);

    const now = new Date().toISOString();
    const user: AuthUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      username,
      fullName: username,
      email: '',
      role: 'admin',
      active: true,
      passwordHash,
      passwordSalt,
      recoveryCodeHash,
      recoveryCodeSalt,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    await createAdminUserInDb(user, resolvedSlug);

    const { token, maxAgeSeconds, expiresAt } = createSessionToken(
      user.username,
      user.tokenVersion,
      true,
      user.role,
      user.id
    );

    const res = NextResponse.json(
      {
        authenticated: true,
        userId: user.id,
        username: user.username,
        role: user.role,
        pageAccess: db.pageAccess,
        token,
        expiresAt,
        recoveryCode,
        loginSlug: resolvedSlug,
      },
      { status: 201 }
    );
    res.headers.set('Set-Cookie', buildSessionCookieHeader(token, maxAgeSeconds));
    return res;
  } catch (error) {
    console.error('Admin setup error:', error);
    return NextResponse.json(
      { error: 'Failed to complete initial admin setup.' },
      { status: 500 }
    );
  }
}
