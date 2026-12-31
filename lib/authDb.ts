import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import {
  getSupabaseServer,
  isNetworkFetchError,
  reportSupabaseFallback,
} from '@/lib/supabaseServer';
import {
  AdminPageKey,
  DEFAULT_USER_PAGE_ACCESS,
  PageAccessMap,
  UserRole,
  canRoleAccessPage,
  normalizePageAccess,
} from '@/lib/accessControlShared';
import { isSameOriginOrCustomHeader } from '@/lib/security';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  passwordHash: string;
  passwordSalt: string;
  recoveryCodeHash: string;
  recoveryCodeSalt: string;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface SafeUserRecord {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  isEnvManaged?: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AuthLoginLog {
  id: string;
  username: string;
  success: boolean;
  timestamp: string;
}

export interface AuthDatabase {
  user: AuthUser | null;
  users: AuthUser[];
  loginHistory: AuthLoginLog[];
  loginSlug: string | null;
  pageAccess: PageAccessMap;
}

export interface SessionPayload {
  sub: string;
  uid?: string;
  role: UserRole;
  ver: number;
  exp: number;
}

export interface AdminAuthResult {
  authenticated: boolean;
  authorized: boolean;
  userId?: string;
  username?: string;
  role?: UserRole;
  pageAccess?: PageAccessMap;
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'auth-db.json');

export const SESSION_COOKIE_NAME = 'renown_session';
export const DEFAULT_BOOTSTRAP_SLUG = 'studio-access';

const RESERVED_SLUGS = new Set([
  'about',
  'services',
  'projects',
  'blog',
  'contact',
  'admin',
  'api',
  'images',
  'assets',
  'uploads',
  'login',
  'signin',
  'signup',
  'register',
]);

const globalForAuth = globalThis as unknown as {
  __renownSigningSecret?: string;
};

function getSigningSecret(): string {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalForAuth.__renownSigningSecret) {
    globalForAuth.__renownSigningSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__renownSigningSecret;
}

export function isEnvPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE?.trim());
}

export function isValidPortalSlug(raw: string): boolean {
  const slug = raw.trim().toLowerCase();
  if (RESERVED_SLUGS.has(slug)) return false;
  return /^[a-z0-9][a-z0-9-]{3,48}[a-z0-9]$/.test(slug);
}

export function hashSecret(
  plain: string,
  providedSalt?: string
): { hash: string; salt: string } {
  const salt = providedSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifySecret(
  plain: string,
  expectedHash: string,
  salt: string
): boolean {
  if (!plain || !expectedHash || !salt) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function generateRecoveryCode(): string {
  const hex = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `RNW-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

function normalizeUserRecord(raw: Partial<AuthUser>): AuthUser {
  const username = String(raw.username || '').trim();
  return {
    id: String(raw.id || `usr-${crypto.randomBytes(6).toString('hex')}`),
    username,
    fullName: String(raw.fullName || username || 'Studio User').trim(),
    email: String(raw.email || '').trim(),
    role: raw.role === 'user' ? 'user' : 'admin',
    active: raw.active !== false,
    passwordHash: String(raw.passwordHash || ''),
    passwordSalt: String(raw.passwordSalt || ''),
    recoveryCodeHash: String(raw.recoveryCodeHash || ''),
    recoveryCodeSalt: String(raw.recoveryCodeSalt || ''),
    tokenVersion: Number(raw.tokenVersion ?? 1),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
    ...(raw.lastLoginAt ? { lastLoginAt: String(raw.lastLoginAt) } : {}),
  };
}

export function toSafeUserRecord(user: AuthUser): SafeUserRecord {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName || user.username,
    email: user.email || '',
    role: user.role === 'user' ? 'user' : 'admin',
    active: user.active !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt || null,
  };
}

function resolvePrimaryAdmin(users: AuthUser[]): AuthUser | null {
  return (
    users.find((u) => u.role === 'admin' && u.active) ||
    users.find((u) => u.role === 'admin') ||
    users[0] ||
    null
  );
}

async function ensureLocalAuthDbExists(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    const initial: AuthDatabase = {
      user: null,
      users: [],
      loginHistory: [],
      loginSlug: null,
      pageAccess: { ...DEFAULT_USER_PAGE_ACCESS },
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

async function readLocalAuthDb(): Promise<AuthDatabase> {
  await ensureLocalAuthDbExists();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  try {
    const parsed = JSON.parse(raw) as Partial<AuthDatabase>;
    let users: AuthUser[] = Array.isArray(parsed.users)
      ? parsed.users.map((u) => normalizeUserRecord(u))
      : [];
    if (users.length === 0 && parsed.user) {
      users = [normalizeUserRecord(parsed.user)];
    }
    const primaryUser = resolvePrimaryAdmin(users);
    return {
      user: primaryUser,
      users,
      loginHistory: Array.isArray(parsed.loginHistory) ? parsed.loginHistory : [],
      loginSlug: parsed.loginSlug ?? null,
      pageAccess: normalizePageAccess(parsed.pageAccess),
    };
  } catch {
    const fallback: AuthDatabase = {
      user: null,
      users: [],
      loginHistory: [],
      loginSlug: null,
      pageAccess: { ...DEFAULT_USER_PAGE_ACCESS },
    };
    await fs.writeFile(DB_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

async function writeLocalAuthDb(data: AuthDatabase): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const normalized: AuthDatabase = {
    ...data,
    users: data.users.map((u) => normalizeUserRecord(u)),
    user: resolvePrimaryAdmin(data.users),
    pageAccess: normalizePageAccess(data.pageAccess),
  };
  const tempPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(normalized, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

export async function readAuthDb(): Promise<AuthDatabase> {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return readLocalAuthDb();
  }

  const [usersRes, logsRes, settingsRes, accessRes] = await Promise.all([
    supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: true }),
    supabase
      .from('admin_login_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(50),
    supabase
      .from('portal_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle(),
    supabase
      .from('admin_access_control')
      .select('*')
      .eq('id', 'default')
      .maybeSingle(),
  ]);

  const localFallback = await readLocalAuthDb();
  const localById = new Map(localFallback.users.map((u) => [u.id, u]));

  let userRows = usersRes.data;
  let usersError = usersRes.error;
  if (usersError) {
    if (isNetworkFetchError(usersError.message)) {
      reportSupabaseFallback('admin_users read', usersError.message);
    } else {
      const retryUsers = await supabase.from('admin_users').select('*');
      if (!retryUsers.error) {
        userRows = retryUsers.data;
        usersError = null;
      } else {
        reportSupabaseFallback('admin_users read', usersError.message);
      }
    }
  }

  let users: AuthUser[];
  if (usersError) {
    users = [...localFallback.users];
  } else {
    users = (userRows || []).map((userRow) => {
      const id = String(userRow.id);
      const localMeta = localById.get(id);
      return normalizeUserRecord({
        id,
        username: String(userRow.username),
        fullName:
          userRow.full_name !== undefined &&
          userRow.full_name !== null &&
          String(userRow.full_name) !== ''
            ? String(userRow.full_name)
            : localMeta?.fullName || String(userRow.username),
        email:
          userRow.email !== undefined && userRow.email !== null
            ? String(userRow.email)
            : localMeta?.email || '',
        role: userRow.role === 'user' ? 'user' : 'admin',
        active:
          userRow.active !== undefined && userRow.active !== null
            ? Boolean(userRow.active)
            : localMeta
              ? localMeta.active !== false
              : true,
        passwordHash: String(userRow.password_hash),
        passwordSalt: String(userRow.password_salt),
        recoveryCodeHash: String(userRow.recovery_code_hash),
        recoveryCodeSalt: String(userRow.recovery_code_salt),
        tokenVersion: Number(userRow.token_version ?? 1),
        createdAt: String(userRow.created_at || new Date().toISOString()),
        updatedAt: String(userRow.updated_at || new Date().toISOString()),
        ...(userRow.last_login_at
          ? { lastLoginAt: String(userRow.last_login_at) }
          : {}),
      });
    });

    const supabaseIds = new Set(users.map((u) => u.id));
    for (const localUser of localFallback.users) {
      if (!supabaseIds.has(localUser.id)) {
        users.push(localUser);
      }
    }
  }

  if (logsRes.error) {
    reportSupabaseFallback('admin_login_logs read', logsRes.error.message);
  }
  const loginHistory: AuthLoginLog[] = logsRes.error
    ? localFallback.loginHistory
    : (logsRes.data || []).map((row) => ({
        id: String(row.id),
        username: String(row.username),
        success: Boolean(row.success),
        timestamp: String(row.timestamp),
      }));

  if (settingsRes.error) {
    reportSupabaseFallback('portal_settings read', settingsRes.error.message);
  }
  const loginSlug = settingsRes.error
    ? localFallback.loginSlug
    : settingsRes.data?.login_slug
      ? String(settingsRes.data.login_slug)
      : null;

  let pageAccess = { ...DEFAULT_USER_PAGE_ACCESS };
  if (!accessRes.error && accessRes.data?.page_access) {
    pageAccess = normalizePageAccess(
      accessRes.data.page_access as Partial<Record<string, unknown>>
    );
  } else {
    pageAccess = localFallback.pageAccess;
  }

  return {
    user: resolvePrimaryAdmin(users),
    users,
    loginHistory,
    loginSlug,
    pageAccess,
  };
}

export async function getActivePortalLoginSlug(): Promise<string> {
  const envSlug = process.env.ADMIN_LOGIN_SLUG?.trim().toLowerCase();
  if (envSlug && isValidPortalSlug(envSlug)) {
    return envSlug;
  }
  const db = await readAuthDb();
  if (db.loginSlug && isValidPortalSlug(db.loginSlug)) {
    return db.loginSlug;
  }
  return DEFAULT_BOOTSTRAP_SLUG;
}

export async function savePortalLoginSlug(slug: string): Promise<string> {
  const clean = slug.trim().toLowerCase();
  const now = new Date().toISOString();
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('portal_settings').upsert({
      id: 'default',
      login_slug: clean,
      updated_at: now,
    });
    if (!error) return clean;
    reportSupabaseFallback('savePortalLoginSlug', error.message);
  }

  const db = await readLocalAuthDb();
  db.loginSlug = clean;
  await writeLocalAuthDb(db);
  return clean;
}

export async function getPageAccessInDb(): Promise<PageAccessMap> {
  const db = await readAuthDb();
  return normalizePageAccess(db.pageAccess);
}

export async function savePageAccessInDb(
  nextAccess: Partial<Record<AdminPageKey, boolean>>
): Promise<PageAccessMap> {
  const normalized = normalizePageAccess(nextAccess);
  const now = new Date().toISOString();

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('admin_access_control').upsert({
      id: 'default',
      page_access: normalized,
      updated_at: now,
    });
    if (!error) {
      // Keep local mirror synced as well
      const localDb = await readLocalAuthDb();
      localDb.pageAccess = normalized;
      await writeLocalAuthDb(localDb);
      return normalized;
    }
    reportSupabaseFallback('savePageAccessInDb', error.message);
  }

  const db = await readLocalAuthDb();
  db.pageAccess = normalized;
  await writeLocalAuthDb(db);
  return normalized;
}

export function getEnvAdminUsername(db?: AuthDatabase): string {
  return process.env.ADMIN_USERNAME?.trim() || db?.user?.username || 'admin';
}

export function getEnvAdminSafeRecord(db: AuthDatabase): SafeUserRecord | null {
  if (!isEnvPasscodeConfigured()) return null;
  const envUsername = getEnvAdminUsername(db);
  const alreadyInDb = db.users.some(
    (u) =>
      u.id === 'env-admin' ||
      u.username.toLowerCase() === envUsername.toLowerCase()
  );
  if (alreadyInDb) return null;

  const lastEnvLogin = db.loginHistory.find(
    (log) =>
      log.success && log.username.toLowerCase() === envUsername.toLowerCase()
  );
  const nowIso = new Date().toISOString();
  return {
    id: 'env-admin',
    username: envUsername,
    fullName: 'Primary Administrator',
    email: '',
    role: 'admin',
    active: true,
    isEnvManaged: true,
    createdAt: db.user?.createdAt || lastEnvLogin?.timestamp || nowIso,
    updatedAt: db.user?.updatedAt || lastEnvLogin?.timestamp || nowIso,
    lastLoginAt: lastEnvLogin?.timestamp || null,
  };
}

export async function listUsersInDb(): Promise<SafeUserRecord[]> {
  const db = await readAuthDb();
  const safeUsers = db.users.map(toSafeUserRecord);
  const envAdmin = getEnvAdminSafeRecord(db);
  return envAdmin ? [envAdmin, ...safeUsers] : safeUsers;
}

export async function createAdminUserInDb(
  user: AuthUser,
  loginSlug: string
): Promise<void> {
  const normalizedUser = normalizeUserRecord(user);
  const supabase = getSupabaseServer();
  if (supabase) {
    let { error: userErr } = await supabase.from('admin_users').insert({
      id: normalizedUser.id,
      username: normalizedUser.username,
      full_name: normalizedUser.fullName,
      email: normalizedUser.email,
      role: normalizedUser.role,
      active: normalizedUser.active,
      password_hash: normalizedUser.passwordHash,
      password_salt: normalizedUser.passwordSalt,
      recovery_code_hash: normalizedUser.recoveryCodeHash,
      recovery_code_salt: normalizedUser.recoveryCodeSalt,
      token_version: normalizedUser.tokenVersion,
      created_at: normalizedUser.createdAt,
      updated_at: normalizedUser.updatedAt,
      last_login_at: normalizedUser.lastLoginAt || null,
    });

    if (userErr && !isNetworkFetchError(userErr.message)) {
      const retry = await supabase.from('admin_users').insert({
        id: normalizedUser.id,
        username: normalizedUser.username,
        role: normalizedUser.role,
        password_hash: normalizedUser.passwordHash,
        password_salt: normalizedUser.passwordSalt,
        recovery_code_hash: normalizedUser.recoveryCodeHash,
        recovery_code_salt: normalizedUser.recoveryCodeSalt,
        token_version: normalizedUser.tokenVersion,
        created_at: normalizedUser.createdAt,
        updated_at: normalizedUser.updatedAt,
        last_login_at: normalizedUser.lastLoginAt || null,
      });
      userErr = retry.error;
    }

    if (!userErr) {
      await supabase.from('portal_settings').upsert({
        id: 'default',
        login_slug: loginSlug,
        updated_at: normalizedUser.createdAt,
      });
      await supabase.from('admin_login_logs').insert({
        id: `log-${Date.now()}`,
        username: normalizedUser.username,
        success: true,
        timestamp: normalizedUser.createdAt,
      });
    } else {
      reportSupabaseFallback('createAdminUserInDb', userErr.message);
    }
  }

  const db = await readLocalAuthDb();
  db.users = [...db.users.filter((u) => u.id !== normalizedUser.id), normalizedUser];
  db.user = resolvePrimaryAdmin(db.users);
  db.loginSlug = loginSlug;
  db.loginHistory = [
    {
      id: `log-${Date.now()}`,
      username: normalizedUser.username,
      success: true,
      timestamp: normalizedUser.createdAt,
    },
    ...db.loginHistory,
  ].slice(0, 50);
  await writeLocalAuthDb(db);
}

export async function createUserInDb(user: AuthUser): Promise<SafeUserRecord> {
  const normalizedUser = normalizeUserRecord(user);
  const supabase = getSupabaseServer();
  if (supabase) {
    let { error } = await supabase.from('admin_users').insert({
      id: normalizedUser.id,
      username: normalizedUser.username,
      full_name: normalizedUser.fullName,
      email: normalizedUser.email,
      role: normalizedUser.role,
      active: normalizedUser.active,
      password_hash: normalizedUser.passwordHash,
      password_salt: normalizedUser.passwordSalt,
      recovery_code_hash: normalizedUser.recoveryCodeHash,
      recovery_code_salt: normalizedUser.recoveryCodeSalt,
      token_version: normalizedUser.tokenVersion,
      created_at: normalizedUser.createdAt,
      updated_at: normalizedUser.updatedAt,
      last_login_at: normalizedUser.lastLoginAt || null,
    });
    if (error && !isNetworkFetchError(error.message)) {
      const retry = await supabase.from('admin_users').insert({
        id: normalizedUser.id,
        username: normalizedUser.username,
        role: normalizedUser.role,
        password_hash: normalizedUser.passwordHash,
        password_salt: normalizedUser.passwordSalt,
        recovery_code_hash: normalizedUser.recoveryCodeHash,
        recovery_code_salt: normalizedUser.recoveryCodeSalt,
        token_version: normalizedUser.tokenVersion,
        created_at: normalizedUser.createdAt,
        updated_at: normalizedUser.updatedAt,
        last_login_at: normalizedUser.lastLoginAt || null,
      });
      error = retry.error;
    }
    if (error) {
      reportSupabaseFallback('createUserInDb', error.message);
    }
  }

  const db = await readLocalAuthDb();
  db.users = [...db.users.filter((u) => u.id !== normalizedUser.id), normalizedUser];
  db.user = resolvePrimaryAdmin(db.users);
  await writeLocalAuthDb(db);
  return toSafeUserRecord(normalizedUser);
}

export async function updateUserInDb(
  userId: string,
  updates: Partial<{
    username: string;
    fullName: string;
    email: string;
    role: UserRole;
    active: boolean;
    passwordHash: string;
    passwordSalt: string;
    tokenVersion: number;
  }>
): Promise<SafeUserRecord | null> {
  const now = new Date().toISOString();
  const db = await readAuthDb();
  const existing = db.users.find((u) => u.id === userId);
  if (!existing) return null;

  const updated: AuthUser = normalizeUserRecord({
    ...existing,
    ...updates,
    updatedAt: now,
  });

  const supabase = getSupabaseServer();
  if (supabase) {
    let { error } = await supabase
      .from('admin_users')
      .update({
        username: updated.username,
        full_name: updated.fullName,
        email: updated.email,
        role: updated.role,
        active: updated.active,
        password_hash: updated.passwordHash,
        password_salt: updated.passwordSalt,
        token_version: updated.tokenVersion,
        updated_at: updated.updatedAt,
      })
      .eq('id', userId);
    if (error && !isNetworkFetchError(error.message)) {
      const retry = await supabase
        .from('admin_users')
        .update({
          username: updated.username,
          role: updated.role,
          password_hash: updated.passwordHash,
          password_salt: updated.passwordSalt,
          token_version: updated.tokenVersion,
          updated_at: updated.updatedAt,
        })
        .eq('id', userId);
      error = retry.error;
    }
    if (error) {
      reportSupabaseFallback('updateUserInDb', error.message);
    }
  }

  const localDb = await readLocalAuthDb();
  const existsLocally = localDb.users.some((u) => u.id === userId);
  localDb.users = existsLocally
    ? localDb.users.map((u) => (u.id === userId ? updated : u))
    : [...localDb.users, updated];
  localDb.user = resolvePrimaryAdmin(localDb.users);
  await writeLocalAuthDb(localDb);
  return toSafeUserRecord(updated);
}

export async function deleteUserInDb(userId: string): Promise<boolean> {
  let deletedRemote = false;
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', userId);
    if (!error) {
      deletedRemote = true;
    } else {
      reportSupabaseFallback('deleteUserInDb', error.message);
    }
  }

  const db = await readLocalAuthDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== userId);
  db.user = resolvePrimaryAdmin(db.users);
  if (db.users.length !== before) {
    await writeLocalAuthDb(db);
    return true;
  }
  return deletedRemote;
}

export async function updateAdminPasswordInDb(
  userId: string,
  passwordHash: string,
  passwordSalt: string,
  nextTokenVersion: number
): Promise<void> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase
      .from('admin_users')
      .update({
        password_hash: passwordHash,
        password_salt: passwordSalt,
        token_version: nextTokenVersion,
        updated_at: now,
      })
      .eq('id', userId);
    if (!error) return;
    reportSupabaseFallback('updateAdminPasswordInDb', error.message);
  }

  const db = await readLocalAuthDb();
  db.users = db.users.map((u) =>
    u.id === userId
      ? {
          ...u,
          passwordHash,
          passwordSalt,
          tokenVersion: nextTokenVersion,
          updatedAt: now,
        }
      : u
  );
  db.user = resolvePrimaryAdmin(db.users);
  await writeLocalAuthDb(db);
}

export async function appendLoginLog(
  username: string,
  success: boolean,
  userId?: string
): Promise<void> {
  const entry: AuthLoginLog = {
    id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    username: username.slice(0, 80) || 'unknown',
    success,
    timestamp: new Date().toISOString(),
  };

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('admin_login_logs').insert({
      id: entry.id,
      username: entry.username,
      success: entry.success,
      timestamp: entry.timestamp,
    });
    if (success) {
      if (userId) {
        await supabase
          .from('admin_users')
          .update({ last_login_at: entry.timestamp })
          .eq('id', userId);
      } else {
        await supabase
          .from('admin_users')
          .update({ last_login_at: entry.timestamp })
          .eq('username', entry.username);
      }
    }
    if (!error) return;
    reportSupabaseFallback('appendLoginLog', error.message);
  }

  const db = await readLocalAuthDb();
  db.loginHistory = [entry, ...db.loginHistory].slice(0, 50);
  if (success) {
    db.users = db.users.map((u) => {
      const matches = userId
        ? u.id === userId
        : u.username.toLowerCase() === entry.username.toLowerCase();
      return matches ? { ...u, lastLoginAt: entry.timestamp } : u;
    });
    db.user = resolvePrimaryAdmin(db.users);
  }
  await writeLocalAuthDb(db);
}

export async function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string
): Promise<{
  valid: boolean;
  inactive?: boolean;
  userId?: string;
  username: string;
  role: UserRole;
  tokenVersion: number;
  pageAccess: PageAccessMap;
}> {
  const username = usernameInput.trim();
  const db = await readAuthDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();

  if (envPasscode) {
    const envUsername =
      process.env.ADMIN_USERNAME?.trim() || db.user?.username || 'admin';
    const isEnvUser = timingSafeStringEqual(
      username.toLowerCase(),
      envUsername.toLowerCase()
    );
    if (isEnvUser) {
      const passMatches = timingSafeStringEqual(passwordInput, envPasscode);
      await appendLoginLog(username, passMatches);
      return {
        valid: passMatches,
        userId: 'env-admin',
        username: envUsername,
        role: 'admin',
        tokenVersion: db.user?.tokenVersion ?? 1,
        pageAccess: db.pageAccess,
      };
    }
  }

  const matchedUser = db.users.find(
    (u) =>
      u.username.toLowerCase() === username.toLowerCase() ||
      (u.email && username.includes('@') && u.email.toLowerCase() === username.toLowerCase())
  );

  if (!matchedUser) {
    await appendLoginLog(username, false);
    return {
      valid: false,
      username,
      role: 'user',
      tokenVersion: 0,
      pageAccess: db.pageAccess,
    };
  }

  if (matchedUser.active === false) {
    await appendLoginLog(matchedUser.username, false, matchedUser.id);
    return {
      valid: false,
      inactive: true,
      userId: matchedUser.id,
      username: matchedUser.username,
      role: matchedUser.role,
      tokenVersion: 0,
      pageAccess: db.pageAccess,
    };
  }

  const passMatches = verifySecret(
    passwordInput,
    matchedUser.passwordHash,
    matchedUser.passwordSalt
  );
  await appendLoginLog(matchedUser.username, passMatches, matchedUser.id);

  return {
    valid: passMatches,
    userId: matchedUser.id,
    username: matchedUser.username,
    role: matchedUser.role,
    tokenVersion: matchedUser.tokenVersion,
    pageAccess: db.pageAccess,
  };
}

export function createSessionToken(
  username: string,
  tokenVersion: number,
  rememberMe: boolean,
  role: UserRole = 'admin',
  userId?: string
): { token: string; maxAgeSeconds: number; expiresAt: number } {
  const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 8;
  const expiresAt = Date.now() + maxAgeSeconds * 1000;
  const payload: SessionPayload = {
    sub: username,
    ...(userId ? { uid: userId } : {}),
    role,
    ver: tokenVersion,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    maxAgeSeconds,
    expiresAt,
  };
}

export async function verifySessionToken(token: string): Promise<{
  authenticated: boolean;
  userId?: string;
  username?: string;
  role?: UserRole;
  pageAccess?: PageAccessMap;
}> {
  if (!token || !token.includes('.')) {
    return { authenticated: false };
  }

  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) {
    return { authenticated: false };
  }

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!timingSafeStringEqual(providedSig, expectedSig)) {
    return { authenticated: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as SessionPayload;

    if (
      !parsed.sub ||
      (parsed.role !== 'admin' && parsed.role !== 'user') ||
      !parsed.exp ||
      Date.now() > parsed.exp
    ) {
      return { authenticated: false };
    }

    const db = await readAuthDb();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envUsername =
      process.env.ADMIN_USERNAME?.trim() || db.user?.username || 'admin';

    if (
      envPasscode &&
      (parsed.uid === 'env-admin' ||
        (!parsed.uid && parsed.sub.toLowerCase() === envUsername.toLowerCase()))
    ) {
      return {
        authenticated: true,
        userId: 'env-admin',
        username: envUsername,
        role: 'admin',
        pageAccess: db.pageAccess,
      };
    }

    const matchedUser =
      (parsed.uid && db.users.find((u) => u.id === parsed.uid)) ||
      db.users.find(
        (u) => u.username.toLowerCase() === parsed.sub.toLowerCase()
      );

    if (!matchedUser) {
      return { authenticated: false };
    }

    if (matchedUser.active === false) {
      return { authenticated: false };
    }

    if (parsed.ver !== matchedUser.tokenVersion) {
      return { authenticated: false };
    }

    return {
      authenticated: true,
      userId: matchedUser.id,
      username: matchedUser.username,
      role: matchedUser.role,
      pageAccess: db.pageAccess,
    };
  } catch {
    return { authenticated: false };
  }
}

export interface PasswordResetPayload {
  typ: 'pwd_reset';
  uid: string;
  sub: string;
  ver: number;
  exp: number;
}

export function createPasswordResetToken(
  userId: string,
  username: string,
  tokenVersion: number,
  ttlSeconds = 15 * 60
): { token: string; expiresAt: number; expiresInSeconds: number } {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload: PasswordResetPayload = {
    typ: 'pwd_reset',
    uid: userId,
    sub: username,
    ver: tokenVersion,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt,
    expiresInSeconds: ttlSeconds,
  };
}

export async function verifyPasswordResetToken(token: string): Promise<
  | { valid: true; user: AuthUser }
  | { valid: false; expired?: boolean; reason: string }
> {
  if (!token || !token.includes('.')) {
    return { valid: false, reason: 'Invalid password reset token.' };
  }
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) {
    return { valid: false, reason: 'Invalid password reset token.' };
  }

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!timingSafeStringEqual(providedSig, expectedSig)) {
    return { valid: false, reason: 'Invalid password reset token.' };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as PasswordResetPayload;

    if (
      parsed.typ !== 'pwd_reset' ||
      !parsed.uid ||
      !parsed.sub ||
      !parsed.exp
    ) {
      return { valid: false, reason: 'Invalid password reset token.' };
    }

    if (Date.now() > parsed.exp) {
      return {
        valid: false,
        expired: true,
        reason: 'Password reset link has expired. Please request a new reset.',
      };
    }

    const db = await readAuthDb();
    const matchedUser = db.users.find((u) => u.id === parsed.uid);
    if (!matchedUser || matchedUser.active === false) {
      return { valid: false, reason: 'Account is unavailable or inactive.' };
    }

    if (parsed.ver !== matchedUser.tokenVersion) {
      return {
        valid: false,
        expired: true,
        reason: 'This password reset link has already been used or invalidated.',
      };
    }

    return { valid: true, user: matchedUser };
  } catch {
    return { valid: false, reason: 'Invalid password reset token.' };
  }
}

export async function logSuspiciousActivity(
  event: string,
  detail = ''
): Promise<void> {
  const cleanEvent = event.replace(/[\r\n]+/g, ' ').trim().slice(0, 40);
  const cleanDetail = detail.replace(/[\r\n]+/g, ' ').trim().slice(0, 35);
  const label = cleanDetail
    ? `[ALERT] ${cleanEvent}: ${cleanDetail}`
    : `[ALERT] ${cleanEvent}`;
  console.warn(`Security alert — ${label}`);
  try {
    await appendLoginLog(label.slice(0, 80), false);
  } catch {
    // Do not break request flow if log write fails
  }
}

export function buildSessionCookieHeader(
  token: string,
  maxAgeSeconds: number
): string {
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    token
  )}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function buildClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export async function requireAdminAuth(
  req: NextRequest,
  requiredPage?: AdminPageKey
): Promise<AdminAuthResult> {
  const authHeader = req.headers.get('authorization');
  let session: {
    authenticated: boolean;
    userId?: string;
    username?: string;
    role?: UserRole;
    pageAccess?: PageAccessMap;
  } = { authenticated: false };

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    session = await verifySessionToken(bearerToken);
  }

  if (!session.authenticated) {
    const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieToken) {
      return { authenticated: false, authorized: false };
    }

    const method = req.method.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      if (!isSameOriginOrCustomHeader(req)) {
        await logSuspiciousActivity('CSRF check blocked', method);
        return { authenticated: false, authorized: false };
      }
    }

    session = await verifySessionToken(decodeURIComponent(cookieToken));
  }

  if (!session.authenticated || !session.role) {
    return { authenticated: false, authorized: false };
  }

  const authorized = requiredPage
    ? canRoleAccessPage(session.role, session.pageAccess, requiredPage)
    : true;

  if (!authorized && requiredPage) {
    await logSuspiciousActivity(
      'Restricted page blocked',
      `${session.username || 'user'}->${requiredPage}`
    );
  }

  return {
    authenticated: true,
    authorized,
    userId: session.userId,
    username: session.username,
    role: session.role,
    pageAccess: session.pageAccess || { ...DEFAULT_USER_PAGE_ACCESS },
  };
}
