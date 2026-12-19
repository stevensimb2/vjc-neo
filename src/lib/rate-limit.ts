export interface RateLimitOptions {
  namespace: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;
const globalRateLimitStore = globalThis as unknown as {
  __vjcRateLimitBuckets?: Map<string, BucketEntry>;
};

const buckets =
  globalRateLimitStore.__vjcRateLimitBuckets ?? new Map<string, BucketEntry>();
globalRateLimitStore.__vjcRateLimitBuckets = buckets;

function normalizeIpCandidate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  // Strip bracketed IPv6 port: [2001:db8::1]:443 -> 2001:db8::1
  if (trimmed.startsWith("[")) {
    const endBracket = trimmed.indexOf("]");
    if (endBracket > 1) {
      return trimmed.slice(1, endBracket).toLowerCase();
    }
  }

  // Strip IPv4 port (common on Azure App Service X-Forwarded-For: 1.2.3.4:56789)
  const ipv4PortMatch = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(trimmed);
  if (ipv4PortMatch) {
    return ipv4PortMatch[1];
  }

  return trimmed.slice(0, 64).toLowerCase();
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const firstHop = xff.split(",")[0];
    const normalized = normalizeIpCandidate(firstHop ?? "");
    if (normalized) return normalized;
  }

  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) {
    const normalized = normalizeIpCandidate(cfIp);
    if (normalized) return normalized;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    const normalized = normalizeIpCandidate(realIp);
    if (normalized) return normalized;
  }

  return "unknown";
}

function pruneExpiredBuckets(now: number): void {
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }

  // Hard cap to prevent unbounded memory growth under IP spoofing floods
  if (buckets.size >= MAX_BUCKETS) {
    const toRemove = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= toRemove) break;
    }
  }
}

export function checkRateLimit(
  request: Request,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) {
    pruneExpiredBuckets(now);
  }

  const ip = getClientIp(request);
  const key = `${options.namespace}:${ip}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    buckets.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      limit: options.limit,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existing.count >= options.limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    );
    return {
      allowed: false,
      limit: options.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit: options.limit,
    remaining: Math.max(0, options.limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}
