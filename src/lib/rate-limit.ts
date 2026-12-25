interface WindowRecord {
  timestamps: number[];
}

const buckets = new Map<string, WindowRecord>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const record = buckets.get(bucketKey) ?? { timestamps: [] };
  record.timestamps = record.timestamps.filter((t) => t > cutoff);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0] ?? now;
    buckets.set(bucketKey, record);
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + windowMs,
    };
  }

  record.timestamps.push(now);
  buckets.set(bucketKey, record);
  return {
    allowed: true,
    remaining: Math.max(0, limit - record.timestamps.length),
    resetAt: now + windowMs,
  };
}

export function resetRateLimitsForTest(): void {
  buckets.clear();
}
