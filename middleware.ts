import { NextRequest, NextResponse } from 'next/server';

const BLOCKED_INTERNAL_PREFIXES = [
  '/.env',
  '/.git',
  '/data',
  '/supabase',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/tsconfig.json',
  '/next.config',
];

function isLocalHostname(host: string): boolean {
  const bare = host.split(':')[0]?.toLowerCase() || '';
  return bare === 'localhost' || bare === '127.0.0.1' || bare === '::1';
}

function isAllowedOrigin(originHeader: string, req: NextRequest): boolean {
  const requestHost =
    req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  try {
    const parsedOrigin = new URL(originHeader);
    if (requestHost && parsedOrigin.host === requestHost) {
      return true;
    }
    const configuredAppUrl = process.env.APP_URL?.trim();
    if (configuredAppUrl) {
      const allowedAppOrigin = new URL(configuredAppUrl).origin;
      if (parsedOrigin.origin === allowedAppOrigin) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

function applySecurityHeaders(
  res: NextResponse,
  isHttps: boolean,
  isSensitiveRoute: boolean
): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  res.headers.set('X-DNS-Prefetch-Control', 'off');
  if (isHttps) {
    res.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );
  }
  if (isSensitiveRoute) {
    res.headers.set(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private'
    );
    res.headers.set('Pragma', 'no-cache');
  }
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const lowerPath = pathname.toLowerCase();

  // Block direct access to internal config, local JSON stores, or schema files
  if (
    BLOCKED_INTERNAL_PREFIXES.some(
      (prefix) => lowerPath === prefix || lowerPath.startsWith(`${prefix}/`) || lowerPath.startsWith(`${prefix}.`)
    )
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const forwardedProto = req.headers.get('x-forwarded-proto')?.toLowerCase();
  const host =
    req.headers.get('x-forwarded-host') || req.headers.get('host') || '';

  // Enforce HTTPS behind reverse proxy in production on non-local hosts
  if (
    process.env.NODE_ENV === 'production' &&
    forwardedProto === 'http' &&
    host &&
    !isLocalHostname(host)
  ) {
    const httpsUrl = new URL(`https://${host}${pathname}${search}`);
    return NextResponse.redirect(httpsUrl, 308);
  }

  const isHttps =
    forwardedProto === 'https' || req.nextUrl.protocol === 'https:';
  const isSensitiveRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api/admin') ||
    pathname.startsWith('/api/auth');

  // Strict CORS enforcement on API routes (never wildcard *)
  if (pathname.startsWith('/api/')) {
    const origin = req.headers.get('origin');
    if (origin) {
      if (!isAllowedOrigin(origin, req)) {
        return applySecurityHeaders(
          NextResponse.json(
            { error: 'Cross-origin request denied.' },
            { status: 403 }
          ),
          isHttps,
          isSensitiveRoute
        );
      }

      if (req.method === 'OPTIONS') {
        const preflight = new NextResponse(null, { status: 204 });
        preflight.headers.set('Access-Control-Allow-Origin', origin);
        preflight.headers.set('Access-Control-Allow-Credentials', 'true');
        preflight.headers.set(
          'Access-Control-Allow-Methods',
          'GET, POST, PUT, PATCH, DELETE, OPTIONS'
        );
        preflight.headers.set(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, X-Requested-With'
        );
        preflight.headers.set('Vary', 'Origin');
        return applySecurityHeaders(preflight, isHttps, isSensitiveRoute);
      }
    }

    const res = NextResponse.next();
    if (origin && isAllowedOrigin(origin, req)) {
      res.headers.set('Access-Control-Allow-Origin', origin);
      res.headers.set('Access-Control-Allow-Credentials', 'true');
      res.headers.set('Vary', 'Origin');
    }
    return applySecurityHeaders(res, isHttps, isSensitiveRoute);
  }

  return applySecurityHeaders(NextResponse.next(), isHttps, isSensitiveRoute);
}

export const config = {
  matcher: [
    '/((?!_next/|favicon.ico).*)',
  ],
};
