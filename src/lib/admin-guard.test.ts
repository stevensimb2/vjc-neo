import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest, NextResponse } from "next/server";
import { withAdminGuard } from "./admin-guard";
import type { AdminSessionPayload } from "./auth";

const MOCK_SESSION: AdminSessionPayload = {
  userId: "admin-1",
  email: "admin@vjc.my.id",
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe("withAdminGuard", () => {
  it("returns 401 when session is missing", async () => {
    const handler = withAdminGuard(
      async () => NextResponse.json({ ok: true }),
      {
        unauthorizedMessage: "Silakan login.",
        deps: {
          getSession: async () => null,
        },
      }
    );

    const req = new NextRequest("http://localhost:3000/api/admin/leads");
    const res = await handler(req);
    assert.equal(res.status, 401);
    const body = (await res.json()) as { error: string };
    assert.equal(body.error, "Silakan login.");
  });

  it("returns 403 when CSRF origin check fails on POST", async () => {
    const handler = withAdminGuard(
      async () => NextResponse.json({ ok: true }),
      {
        deps: {
          getSession: async () => MOCK_SESSION,
          checkOrigin: () => false,
        },
      }
    );

    const req = new NextRequest("http://localhost:3000/api/admin/articles", {
      method: "POST",
    });
    const res = await handler(req);
    assert.equal(res.status, 403);
  });

  it("skips CSRF check by default for GET requests", async () => {
    let originChecked = false;
    const handler = withAdminGuard(
      async (_req, _ctx, session) =>
        NextResponse.json({ ok: true, userId: session.userId }),
      {
        deps: {
          getSession: async () => MOCK_SESSION,
          checkOrigin: () => {
            originChecked = true;
            return false;
          },
        },
      }
    );

    const req = new NextRequest("http://localhost:3000/api/admin/articles", {
      method: "GET",
    });
    const res = await handler(req);
    assert.equal(res.status, 200);
    assert.equal(originChecked, false);
    const body = (await res.json()) as { userId: string };
    assert.equal(body.userId, "admin-1");
  });

  it("returns 429 with rate-limit headers when limit is exceeded", async () => {
    const capturedKeys: string[] = [];
    const handler = withAdminGuard(
      async () => NextResponse.json({ ok: true }),
      {
        rateLimit: {
          namespace: "test-ns",
          limit: 5,
          windowMs: 60_000,
          errorMessage: "Terlalu banyak percobaan.",
        },
        deps: {
          getSession: async () => MOCK_SESSION,
          checkOrigin: () => true,
          checkRateLimit: async (key) => {
            capturedKeys.push(key);
            return {
              allowed: false,
              limit: 5,
              remaining: 0,
              retryAfterSeconds: 42,
            };
          },
        },
      }
    );

    const req = new NextRequest("http://localhost:3000/api/admin/articles/generate", {
      method: "POST",
    });
    const res = await handler(req);
    assert.equal(res.status, 429);
    assert.equal(res.headers.get("Retry-After"), "42");
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "0");
    assert.deepEqual(capturedKeys, ["admin-1"]);
  });
});
