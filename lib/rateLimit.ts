interface RateBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const globalForRateLimit = globalThis as unknown as {
  __renownRateLimitStore?: Map<string, RateBucket>;
  __renownLastCleanup?: number;
};

function getStore(): Map<string, RateBucket> {
  if (!globalForRateLimit.__renownRateLimitStore) {
    globalForRateLimit.__renownRateLimitStore = new Map();
  }
  return globalForRateLimit.__renownRateLimitStore;
}

function pruneStoreIfNeeded(now: number, maxWindowMs: number): void {
  const lastCleanup = globalForRateLimit.__renownLastCleanup || 0;
  if (now - lastCleanup < 60_000) return;
  globalForRateLimit.__renownLastCleanup = now;

  const store = getStore();
  for (const [key, bucket] of store.entries()) {
    const active = bucket.timestamps.filter((ts) => now - ts < maxWindowMs);
    if (active.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneStoreIfNeeded(now, windowMs);

  const store = getStore();
  const bucket = store.get(key) || { timestamps: [] };
  const recent = bucket.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    bucket.timestamps = recent;
    store.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  bucket.timestamps = recent;
  store.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

export const RATE_LIMITS = {
  login: { maxRequests: 10, windowMs: 15 * 60 * 1000 },
  resetPassword: { maxRequests: 5, windowMs: 15 * 60 * 1000 },
  setup: { maxRequests: 5, windowMs: 15 * 60 * 1000 },
  contact: { maxRequests: 8, windowMs: 15 * 60 * 1000 },
  upload: { maxRequests: 40, windowMs: 5 * 60 * 1000 },
  adminMutation: { maxRequests: 90, windowMs: 60 * 1000 },
} as const;
