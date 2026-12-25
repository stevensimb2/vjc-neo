import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkPersistentRateLimitByKey,
  checkRateLimit,
  checkRateLimitByKey,
  getClientIp,
  type RateLimitUpsertExecutor,
} from "./rate-limit";

function makeRequest(headers: Record<string, string> = {}): Request {
  return new Request("https://vjc.my.id/api/admin/auth/login", {
    method: "POST",
    headers,
  });
}

describe("getClientIp", () => {
  it("prefers cf-connecting-ip over a spoofed x-forwarded-for", () => {
    const req = makeRequest({
      "x-forwarded-for": "198.51.100.1, 198.51.100.2",
      "cf-connecting-ip": "203.0.113.10",
      "x-real-ip": "192.0.2.99",
    });

    assert.equal(getClientIp(req), "203.0.113.10");
  });

  it("selects the rightmost non-empty hop from multi-hop x-forwarded-for and strips port", () => {
    const req = makeRequest({
      "x-forwarded-for": "198.51.100.1, 203.0.113.42:54321",
    });

    assert.equal(getClientIp(req), "203.0.113.42");
  });

  it("ignores trailing empty hops in x-forwarded-for", () => {
    const req = makeRequest({
      "x-forwarded-for": "198.51.100.1, 203.0.113.42:54321,   ",
    });

    assert.equal(getClientIp(req), "203.0.113.42");
  });

  it("strips port from bracketed IPv6 in rightmost x-forwarded-for hop", () => {
    const req = makeRequest({
      "x-forwarded-for": "198.51.100.1, [2001:DB8::42]:54321",
    });

    assert.equal(getClientIp(req), "2001:db8::42");
  });

  it("falls back to x-real-ip when cf-connecting-ip and x-forwarded-for are empty", () => {
    const req = makeRequest({
      "cf-connecting-ip": "   ",
      "x-forwarded-for": " ,  ",
      "x-real-ip": "192.0.2.77:8080",
    });

    assert.equal(getClientIp(req), "192.0.2.77");
  });

  it("returns unknown when no client IP headers are present", () => {
    assert.equal(getClientIp(makeRequest()), "unknown");
  });
});

describe("checkRateLimit", () => {
  it("prevents left-hop x-forwarded-for spoofing from bypassing IP limits", () => {
    const namespace = `test-xff-spoof-${Date.now()}`;
    const opts = { namespace, limit: 2, windowMs: 60_000 };

    const first = checkRateLimit(
      makeRequest({ "x-forwarded-for": "10.0.0.1, 203.0.113.55:11111" }),
      opts
    );
    const second = checkRateLimit(
      makeRequest({ "x-forwarded-for": "10.0.0.2, 203.0.113.55:22222" }),
      opts
    );
    const third = checkRateLimit(
      makeRequest({ "x-forwarded-for": "10.0.0.3, 203.0.113.55:33333" }),
      opts
    );

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(third.allowed, false);
    assert.equal(third.remaining, 0);
    assert.ok(third.retryAfterSeconds >= 1);
  });
});

describe("checkRateLimitByKey", () => {
  it("enforces per-key limits with case/whitespace normalization", () => {
    const namespace = `test-email-key-${Date.now()}`;
    const opts = { namespace, limit: 3, windowMs: 60_000 };

    const r1 = checkRateLimitByKey("Admin@VJC.my.id", opts);
    const r2 = checkRateLimitByKey("  admin@vjc.my.id  ", opts);
    const r3 = checkRateLimitByKey("ADMIN@vjc.my.id", opts);
    const r4 = checkRateLimitByKey("admin@vjc.my.id", opts);

    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 2);
    assert.equal(r2.allowed, true);
    assert.equal(r2.remaining, 1);
    assert.equal(r3.allowed, true);
    assert.equal(r3.remaining, 0);
    assert.equal(r4.allowed, false);
    assert.equal(r4.remaining, 0);
    assert.equal(r4.limit, 3);
    assert.ok(r4.retryAfterSeconds >= 1);
  });

  it("isolates buckets across different keys and namespaces", () => {
    const ts = Date.now();
    const nsA = `test-iso-a-${ts}`;
    const nsB = `test-iso-b-${ts}`;

    assert.equal(
      checkRateLimitByKey("admin@vjc.my.id", {
        namespace: nsA,
        limit: 1,
        windowMs: 60_000,
      }).allowed,
      true
    );
    assert.equal(
      checkRateLimitByKey("admin@vjc.my.id", {
        namespace: nsA,
        limit: 1,
        windowMs: 60_000,
      }).allowed,
      false
    );

    // Different key in same namespace is still allowed
    assert.equal(
      checkRateLimitByKey("other@vjc.my.id", {
        namespace: nsA,
        limit: 1,
        windowMs: 60_000,
      }).allowed,
      true
    );

    // Same key in different namespace is still allowed
    assert.equal(
      checkRateLimitByKey("admin@vjc.my.id", {
        namespace: nsB,
        limit: 1,
        windowMs: 60_000,
      }).allowed,
      true
    );
  });

  it("resets the bucket once windowMs elapses", () => {
    const namespace = `test-window-reset-${Date.now()}`;
    const originalNow = Date.now;
    let fakeNow = 1_700_000_000_000;
    Date.now = () => fakeNow;

    try {
      const opts = { namespace, limit: 1, windowMs: 10_000 };

      assert.equal(checkRateLimitByKey("admin@vjc.my.id", opts).allowed, true);
      const blocked = checkRateLimitByKey("admin@vjc.my.id", opts);
      assert.equal(blocked.allowed, false);
      assert.equal(blocked.retryAfterSeconds, 10);

      fakeNow += 10_000;

      const afterReset = checkRateLimitByKey("admin@vjc.my.id", opts);
      assert.equal(afterReset.allowed, true);
      assert.equal(afterReset.remaining, 0);
    } finally {
      Date.now = originalNow;
    }
  });
});

describe("checkPersistentRateLimitByKey", () => {
  it("enforces atomic upsert counts under concurrent burst requests", async () => {
    const store = new Map<string, { count: number; resetAt: Date }>();
    const atomicUpsert: RateLimitUpsertExecutor = async (
      bucketKey,
      limit,
      nowDate,
      nextResetAt
    ) => {
      const existing = store.get(bucketKey);
      if (!existing || existing.resetAt.getTime() <= nowDate.getTime()) {
        const entry = { count: 1, resetAt: nextResetAt };
        store.set(bucketKey, entry);
        return [entry];
      }
      const nextCount =
        existing.count > limit ? existing.count : existing.count + 1;
      const updated = { count: nextCount, resetAt: existing.resetAt };
      store.set(bucketKey, updated);
      return [updated];
    };

    const opts = {
      namespace: `test-atomic-${Date.now()}`,
      limit: 3,
      windowMs: 60_000,
    };

    const results = await Promise.all(
      Array.from({ length: 6 }, () =>
        checkPersistentRateLimitByKey("203.0.113.99", opts, {
          upsert: atomicUpsert,
        })
      )
    );

    const allowedCount = results.filter((r) => r.allowed).length;
    const blockedCount = results.filter((r) => !r.allowed).length;
    assert.equal(allowedCount, 3);
    assert.equal(blockedCount, 3);
    assert.equal(
      store.get(`${opts.namespace}:203.0.113.99`)?.count,
      4,
      "count should cap at limit + 1 to prevent integer overflow"
    );
  });

  it("falls back to in-memory limiter when persistent upsert throws", async () => {
    const failingUpsert: RateLimitUpsertExecutor = async () => {
      throw new Error('relation "RateLimitBucket" does not exist');
    };

    const opts = {
      namespace: `test-fallback-${Date.now()}`,
      limit: 2,
      windowMs: 60_000,
    };

    const r1 = await checkPersistentRateLimitByKey("198.51.100.7", opts, {
      upsert: failingUpsert,
    });
    const r2 = await checkPersistentRateLimitByKey("198.51.100.7", opts, {
      upsert: failingUpsert,
    });
    const r3 = await checkPersistentRateLimitByKey("198.51.100.7", opts, {
      upsert: failingUpsert,
    });

    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
  });
});
