import type { NextRequest } from 'next/server';

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS_RE, '');
}

export function sanitizeTextInput(value: unknown, maxLen: number): string {
  return stripControlChars(String(value ?? ''))
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeSingleLineText(value: unknown, maxLen: number): string {
  return stripControlChars(String(value ?? ''))
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 160) return false;
  if (/[\r\n\0]/.test(email)) return false;
  return EMAIL_RE.test(email);
}

export function isValidPhone(phone: string): boolean {
  if (!phone || phone.length < 6 || phone.length > 40) return false;
  if (!/^[+\d()\s.-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 20;
}

/**
 * Allows only single-slash app-relative paths (blocks //protocol-relative)
 * or explicit http:/https: URLs. Blocks javascript:, data:, vbscript:, file:.
 */
export function isSafeMediaUrl(value: string, allowEmpty = false): boolean {
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (/[\r\n\0\t\\]/.test(trimmed)) return false;

  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  return 'local';
}

export function isSameOriginOrCustomHeader(req: NextRequest): boolean {
  if (req.headers.get('x-requested-with') === 'XMLHttpRequest') {
    return true;
  }
  const secFetchSite = req.headers.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite === 'same-origin') {
    return true;
  }
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host === host) return true;
    const appUrl = process.env.APP_URL?.trim();
    if (appUrl && parsedOrigin.origin === new URL(appUrl).origin) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
