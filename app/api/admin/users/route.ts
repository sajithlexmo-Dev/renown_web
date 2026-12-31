import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  requireAdminAuth,
  readAuthDb,
  listUsersInDb,
  createUserInDb,
  updateUserInDb,
  deleteUserInDb,
  hashSecret,
  generateRecoveryCode,
  isEnvPasscodeConfigured,
  getEnvAdminUsername,
  AuthUser,
} from '@/lib/authDb';
import { UserRole } from '@/lib/accessControlShared';
import { getClientIp, isValidEmail, sanitizeSingleLineText } from '@/lib/security';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

function parseRole(raw: unknown): UserRole {
  return raw === 'admin' ? 'admin' : 'user';
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'users');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for User Accounts.' },
        { status: 403 }
      );
    }

    const users = await listUsersInDb();
    return NextResponse.json({
      users,
      currentUserId: auth.userId || null,
      currentUsername: auth.username || null,
      currentRole: auth.role || 'admin',
    });
  } catch (error) {
    console.error('List users error:', error);
    return NextResponse.json(
      { error: 'Failed to load user accounts.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'users');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for User Accounts.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `admin-users:${auth.userId || ip}`,
      RATE_LIMITS.adminMutation.maxRequests,
      RATE_LIMITS.adminMutation.windowMs
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const username = sanitizeSingleLineText(body.username, 60);
    const fullName = sanitizeSingleLineText(body.fullName, 100);
    const email = sanitizeSingleLineText(body.email, 160);
    const password = String(body.password ?? '');
    const role = parseRole(body.role);
    const active = body.active !== false;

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

    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password must be between 8 and 128 characters.' },
        { status: 400 }
      );
    }

    if (auth.role !== 'admin' && role === 'admin') {
      return NextResponse.json(
        { error: 'Only an Admin can create Admin accounts.' },
        { status: 403 }
      );
    }

    const db = await readAuthDb();
    const envUsernameConflict =
      isEnvPasscodeConfigured() &&
      username.toLowerCase() === getEnvAdminUsername(db).toLowerCase();
    const duplicate =
      envUsernameConflict ||
      db.users.some(
        (u) => u.username.toLowerCase() === username.toLowerCase()
      );
    if (duplicate) {
      return NextResponse.json(
        { error: 'A user with this username already exists.' },
        { status: 409 }
      );
    }

    const { hash: passwordHash, salt: passwordSalt } = hashSecret(password);
    const recoveryCode = generateRecoveryCode();
    const { hash: recoveryCodeHash, salt: recoveryCodeSalt } =
      hashSecret(recoveryCode);

    const now = new Date().toISOString();
    const newUser: AuthUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      username,
      fullName: fullName || username,
      email,
      role,
      active,
      passwordHash,
      passwordSalt,
      recoveryCodeHash,
      recoveryCodeSalt,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now,
    };

    const created = await createUserInDb(newUser);
    const users = await listUsersInDb();

    return NextResponse.json(
      { user: created, recoveryCode, users },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'Failed to create user account.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'users');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for User Accounts.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `admin-users:${auth.userId || ip}`,
      RATE_LIMITS.adminMutation.maxRequests,
      RATE_LIMITS.adminMutation.windowMs
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const id = sanitizeSingleLineText(body.id, 80);
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required.' },
        { status: 400 }
      );
    }

    if (id === 'env-admin') {
      return NextResponse.json(
        {
          error:
            'The primary server-configured Admin account is managed via environment settings and cannot be edited or deactivated here.',
        },
        { status: 400 }
      );
    }

    const db = await readAuthDb();
    const target = db.users.find((u) => u.id === id);
    if (!target) {
      return NextResponse.json(
        { error: 'User account not found.' },
        { status: 404 }
      );
    }

    if (auth.role !== 'admin') {
      if (target.role === 'admin' || body.role === 'admin') {
        return NextResponse.json(
          { error: 'Only an Admin can modify Admin accounts or assign Admin role.' },
          { status: 403 }
        );
      }
    }

    const nextUsername =
      body.username !== undefined
        ? sanitizeSingleLineText(body.username, 60)
        : target.username;
    const nextFullName =
      body.fullName !== undefined
        ? sanitizeSingleLineText(body.fullName, 100) || nextUsername
        : target.fullName;
    const nextEmail =
      body.email !== undefined
        ? sanitizeSingleLineText(body.email, 160)
        : target.email;
    const nextRole: UserRole =
      body.role !== undefined ? parseRole(body.role) : target.role;
    const nextActive =
      body.active !== undefined ? Boolean(body.active) : target.active;
    const rawPassword =
      typeof body.password === 'string' ? body.password : '';

    if (nextUsername.length < 3 || nextUsername.length > 60) {
      return NextResponse.json(
        { error: 'Username must be between 3 and 60 characters.' },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(nextUsername)) {
      return NextResponse.json(
        {
          error:
            'Username can only contain letters, numbers, dots, underscores, and hyphens.',
        },
        { status: 400 }
      );
    }

    if (nextEmail && !isValidEmail(nextEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (rawPassword && (rawPassword.length < 8 || rawPassword.length > 128)) {
      return NextResponse.json(
        { error: 'New password must be between 8 and 128 characters.' },
        { status: 400 }
      );
    }

    const envUsernameConflict =
      isEnvPasscodeConfigured() &&
      nextUsername.toLowerCase() === getEnvAdminUsername(db).toLowerCase();
    const duplicate =
      envUsernameConflict ||
      db.users.some(
        (u) =>
          u.id !== id && u.username.toLowerCase() === nextUsername.toLowerCase()
      );
    if (duplicate) {
      return NextResponse.json(
        { error: 'Another user already uses this username.' },
        { status: 409 }
      );
    }

    const isSelf =
      (auth.userId && target.id === auth.userId) ||
      (auth.username &&
        target.username.toLowerCase() === auth.username.toLowerCase());

    if (isSelf && !nextActive) {
      return NextResponse.json(
        { error: 'You cannot set your own currently signed-in account to Inactive.' },
        { status: 400 }
      );
    }

    const remainingActiveAdmins =
      db.users.filter((u) => {
        if (u.id === id) return nextRole === 'admin' && nextActive;
        return u.role === 'admin' && u.active !== false;
      }).length + (isEnvPasscodeConfigured() ? 1 : 0);

    if (remainingActiveAdmins === 0) {
      return NextResponse.json(
        { error: 'At least one active Admin account must remain.' },
        { status: 400 }
      );
    }

    const securityChanged =
      nextRole !== target.role ||
      nextActive !== target.active ||
      nextUsername !== target.username ||
      Boolean(rawPassword);

    const patch: Parameters<typeof updateUserInDb>[1] = {
      username: nextUsername,
      fullName: nextFullName,
      email: nextEmail,
      role: nextRole,
      active: nextActive,
      tokenVersion: securityChanged ? target.tokenVersion + 1 : target.tokenVersion,
    };

    if (rawPassword) {
      const { hash, salt } = hashSecret(rawPassword);
      patch.passwordHash = hash;
      patch.passwordSalt = salt;
    }

    const updated = await updateUserInDb(id, patch);
    const users = await listUsersInDb();

    return NextResponse.json({ user: updated, users });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Failed to update user account.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'users');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for User Accounts.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `admin-users:${auth.userId || ip}`,
      RATE_LIMITS.adminMutation.maxRequests,
      RATE_LIMITS.adminMutation.windowMs
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const id = req.nextUrl.searchParams.get('id')?.trim() || '';
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required.' },
        { status: 400 }
      );
    }

    if (id === 'env-admin') {
      return NextResponse.json(
        {
          error:
            'The primary server-configured Admin account cannot be deleted.',
        },
        { status: 400 }
      );
    }

    const db = await readAuthDb();
    const target = db.users.find((u) => u.id === id);
    if (!target) {
      return NextResponse.json(
        { error: 'User account not found.' },
        { status: 404 }
      );
    }

    if (auth.role !== 'admin' && target.role === 'admin') {
      return NextResponse.json(
        { error: 'Only an Admin can delete Admin accounts.' },
        { status: 403 }
      );
    }

    const isSelf =
      (auth.userId && target.id === auth.userId) ||
      (auth.username &&
        target.username.toLowerCase() === auth.username.toLowerCase());
    if (isSelf) {
      return NextResponse.json(
        { error: 'You cannot delete your own currently signed-in account.' },
        { status: 400 }
      );
    }

    const remainingActiveAdmins =
      db.users.filter(
        (u) => u.id !== id && u.role === 'admin' && u.active !== false
      ).length + (isEnvPasscodeConfigured() ? 1 : 0);

    if (remainingActiveAdmins === 0) {
      return NextResponse.json(
        { error: 'At least one active Admin account must remain.' },
        { status: 400 }
      );
    }

    await deleteUserInDb(id);
    const users = await listUsersInDb();

    return NextResponse.json({ deleted: true, id, users });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Failed to delete user account.' },
      { status: 500 }
    );
  }
}
