import { prisma } from "@/lib/prisma";
import { redactSecrets } from "@/lib/settings";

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
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) {
    const normalized = normalizeIpCandidate(cfIp);
    if (normalized) return normalized;
  }

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const hops = xff
      .split(",")
      .map((hop) => normalizeIpCandidate(hop))
      .filter(Boolean);
    const rightmostHop = hops[hops.length - 1];
    if (rightmostHop) return rightmostHop;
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

export function checkRateLimitByKey(
  key: string,
  options: Omit<RateLimitOptions, "namespace"> & { namespace: string }
): RateLimitResult {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) {
    pruneExpiredBuckets(now);
  }

  const normalizedKey = key.trim().slice(0, 256).toLowerCase() || "unknown";
  const bucketKey = `${options.namespace}:${normalizedKey}`;
  const existing = buckets.get(bucketKey);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    buckets.set(bucketKey, { count: 1, resetAt });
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

export function checkRateLimit(
  request: Request,
  options: RateLimitOptions
): RateLimitResult {
  return checkRateLimitByKey(getClientIp(request), options);
}

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const FALLBACK_WARN_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanupAt = 0;
let lastFallbackWarnAt = 0;

function maybeCleanupExpiredBuckets(now: number): void {
  if (now - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastCleanupAt = now;
  void prisma.rateLimitBucket
    .deleteMany({ where: { resetAt: { lte: new Date(now) } } })
    .catch(() => {
      // Non-fatal opportunistic cleanup
    });
}

interface PersistentRateLimitRow {
  count: number | bigint;
  resetAt: Date | string;
}

export type RateLimitUpsertExecutor = (
  bucketKey: string,
  limit: number,
  nowDate: Date,
  nextResetAt: Date
) => Promise<PersistentRateLimitRow[]>;

const defaultPersistentUpsert: RateLimitUpsertExecutor = (
  bucketKey,
  limit,
  nowDate,
  nextResetAt
) =>
  prisma.$queryRaw<PersistentRateLimitRow[]>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt")
    VALUES (${bucketKey}, 1, ${nextResetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."resetAt" <= ${nowDate} THEN 1
        WHEN "RateLimitBucket"."count" > ${limit} THEN "RateLimitBucket"."count"
        ELSE "RateLimitBucket"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "RateLimitBucket"."resetAt" <= ${nowDate} THEN ${nextResetAt}
        ELSE "RateLimitBucket"."resetAt"
      END
    RETURNING "count", "resetAt"
  `;

async function runAtomicPersistentUpsert(
  bucketKey: string,
  options: RateLimitOptions,
  now: number,
  executor: RateLimitUpsertExecutor = defaultPersistentUpsert
): Promise<RateLimitResult> {
  const nowDate = new Date(now);
  const nextResetAt = new Date(now + options.windowMs);
  const rows = await executor(bucketKey, options.limit, nowDate, nextResetAt);
  const row = rows[0];
  if (!row) {
    throw new Error("Atomic rate-limit upsert returned no rows.");
  }

  const count = Number(row.count);
  const resetAtMs =
    row.resetAt instanceof Date
      ? row.resetAt.getTime()
      : new Date(row.resetAt).getTime();
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - now) / 1000));

  if (count > options.limit) {
    return {
      allowed: false,
      limit: options.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    limit: options.limit,
    remaining: Math.max(0, options.limit - count),
    retryAfterSeconds,
  };
}

export async function checkPersistentRateLimitByKey(
  key: string,
  options: RateLimitOptions,
  deps?: { upsert?: RateLimitUpsertExecutor }
): Promise<RateLimitResult> {
  if (!deps?.upsert && (!process.env.DATABASE_URL || process.env.NODE_ENV === "test")) {
    return checkRateLimitByKey(key, options);
  }

  const now = Date.now();
  const normalizedKey = key.trim().slice(0, 256).toLowerCase() || "unknown";
  const bucketKey = `${options.namespace}:${normalizedKey}`;

  if (!deps?.upsert) {
    maybeCleanupExpiredBuckets(now);
  }

  try {
    return await runAtomicPersistentUpsert(
      bucketKey,
      options,
      now,
      deps?.upsert
    );
  } catch (err) {
    if (!deps?.upsert && now - lastFallbackWarnAt >= FALLBACK_WARN_INTERVAL_MS) {
      lastFallbackWarnAt = now;
      const msg =
        err instanceof Error ? redactSecrets(err.message) : "Unknown error";
      console.warn(
        "[rate-limit] Persistent DB rate limit failed; falling back to in-memory store:",
        msg
      );
    }
    return checkRateLimitByKey(key, options);
  }
}

export async function checkPersistentRateLimit(
  request: Request,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  return checkPersistentRateLimitByKey(getClientIp(request), options);
}
