import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  readAuthDb,
  updateAdminPasswordInDb,
  isEnvPasscodeConfigured,
  verifySecret,
  hashSecret,
  buildClearSessionCookieHeader,
  createPasswordResetToken,
  verifyPasswordResetToken,
  logSuspiciousActivity,
} from '@/lib/authDb';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import { getClientIp, isSameOriginOrCustomHeader } from '@/lib/security';

export const dynamic = 'force-dynamic';

function timingSafeMatch(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export async function POST(req: NextRequest) {
  try {
    if (!isSameOriginOrCustomHeader(req)) {
      await logSuspiciousActivity('Cross-site reset blocked', getClientIp(req));
      return NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `reset:${ip}`,
      RATE_LIMITS.resetPassword.maxRequests,
      RATE_LIMITS.resetPassword.windowMs
    );
    if (!limit.allowed) {
      await logSuspiciousActivity('Password reset rate limit', ip);
      return NextResponse.json(
        {
          error:
            'Too many password reset attempts. Please wait 15 minutes and try again.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    if (isEnvPasscodeConfigured()) {
      return NextResponse.json(
        {
          error:
            'Password is managed via server Secrets (ADMIN_PASSCODE). Update it in your environment settings.',
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const action = String(body.action ?? '').trim().toLowerCase();

    // Step 1: Verify username + recovery code -> issue a 15-minute expiring reset token
    if (action === 'request') {
      const username = String(body.username ?? '').trim();
      const recoveryCode = String(body.recoveryCode ?? '').trim();

      if (!username || !recoveryCode) {
        return NextResponse.json(
          { error: 'Username and recovery code are required.' },
          { status: 400 }
        );
      }

      const db = await readAuthDb();
      const matchedUser = db.users.find((u) =>
        timingSafeMatch(username.toLowerCase(), u.username.toLowerCase())
      );

      if (!matchedUser || matchedUser.active === false) {
        await logSuspiciousActivity('Invalid password reset verification', username);
        return NextResponse.json(
          { error: 'Invalid username or recovery code.' },
          { status: 401 }
        );
      }

      const envRecovery = process.env.ADMIN_RECOVERY_CODE?.trim();
      const codeMatches =
        envRecovery && matchedUser.role === 'admin'
          ? timingSafeMatch(recoveryCode, envRecovery)
          : verifySecret(
              recoveryCode,
              matchedUser.recoveryCodeHash,
              matchedUser.recoveryCodeSalt
            );

      if (!codeMatches) {
        await logSuspiciousActivity('Failed recovery code check', matchedUser.username);
        return NextResponse.json(
          { error: 'Invalid username or recovery code.' },
          { status: 401 }
        );
      }

      const issued = createPasswordResetToken(
        matchedUser.id,
        matchedUser.username,
        matchedUser.tokenVersion,
        15 * 60
      );

      return NextResponse.json({
        verified: true,
        username: matchedUser.username,
        resetToken: issued.token,
        expiresAt: issued.expiresAt,
        expiresInSeconds: issued.expiresInSeconds,
      });
    }

    // Step 2: Confirm password reset using the expiring single-use reset token
    const resetToken = String(body.resetToken ?? '').trim();
    const newPassword = String(body.newPassword ?? '');

    if (!resetToken) {
      return NextResponse.json(
        {
          error:
            'A valid, unexpired reset verification token is required. Please verify your recovery code first.',
        },
        { status: 400 }
      );
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        { error: 'New password must be between 8 and 128 characters long.' },
        { status: 400 }
      );
    }

    const tokenCheck = await verifyPasswordResetToken(resetToken);
    if (!tokenCheck.valid) {
      await logSuspiciousActivity(
        tokenCheck.expired ? 'Expired reset token used' : 'Invalid reset token used',
        ip
      );
      return NextResponse.json(
        { error: tokenCheck.reason },
        { status: tokenCheck.expired ? 410 : 401 }
      );
    }

    const { hash: passwordHash, salt: passwordSalt } = hashSecret(newPassword);
    await updateAdminPasswordInDb(
      tokenCheck.user.id,
      passwordHash,
      passwordSalt,
      tokenCheck.user.tokenVersion + 1
    );

    const res = NextResponse.json({
      success: true,
      message:
        'Your password has been updated. Please log in with your new password.',
    });
    res.headers.set('Set-Cookie', buildClearSessionCookieHeader());
    return res;
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Failed to reset password.' },
      { status: 500 }
    );
  }
}
