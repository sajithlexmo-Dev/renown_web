import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_TIMEOUT_MS = 3500;
const SUPABASE_RETRY_COOLDOWN_MS = 60_000;

const globalForSupabase = globalThis as unknown as {
  __renownSupabaseClient?: SupabaseClient | null;
  __renownSupabaseSig?: string;
  __renownSupabaseDownUntil?: number;
  __renownSupabaseNoticeAt?: number;
};

export function isSupabaseConfigured(): boolean {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(url && key);
}

export function isNetworkFetchError(message?: string | null): boolean {
  if (!message) return false;
  return /fetch failed|ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EAI_AGAIN|Bad Gateway|CONNECT tunnel|aborted|timed? out/i.test(
    message
  );
}

export function markSupabaseUnavailable(reason?: string): void {
  const now = Date.now();
  globalForSupabase.__renownSupabaseDownUntil = now + SUPABASE_RETRY_COOLDOWN_MS;
  const lastNotice = globalForSupabase.__renownSupabaseNoticeAt || 0;
  if (now - lastNotice >= SUPABASE_RETRY_COOLDOWN_MS) {
    globalForSupabase.__renownSupabaseNoticeAt = now;
    const detail = reason ? ` (${reason})` : '';
    console.info(
      `Supabase is currently unreachable${detail}; serving from local fallback storage and retrying in 60s.`
    );
  }
}

export function reportSupabaseFallback(
  scope: string,
  errorMessage?: string | null
): void {
  const msg = errorMessage || 'Unknown error';
  if (isNetworkFetchError(msg)) {
    markSupabaseUnavailable(msg);
    return;
  }
  console.warn(`Supabase ${scope} fallback:`, msg);
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const timeoutSignal = AbortSignal.timeout(SUPABASE_TIMEOUT_MS);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;

  try {
    return await fetch(input, { ...init, signal });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    markSupabaseUnavailable(msg);
    throw err;
  }
}

export function getSupabaseServer(): SupabaseClient | null {
  const downUntil = globalForSupabase.__renownSupabaseDownUntil || 0;
  if (downUntil > Date.now()) {
    return null;
  }

  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !secretKey) {
    return null;
  }

  const sig = `${url}::${secretKey.slice(0, 12)}`;
  if (
    !globalForSupabase.__renownSupabaseClient ||
    globalForSupabase.__renownSupabaseSig !== sig
  ) {
    globalForSupabase.__renownSupabaseClient = createClient(url, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: fetchWithTimeout,
      },
    });
    globalForSupabase.__renownSupabaseSig = sig;
  }

  return globalForSupabase.__renownSupabaseClient;
}
