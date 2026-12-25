import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "./route";

describe("POST /api/admin/articles/auto-cron", () => {
  it("rate-limits repeated unauthorized attempts per IP before secret verification", async () => {
    const prevSecret = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "expected-cron-secret-value";

    try {
      const ip = `203.0.113.${Math.floor(Math.random() * 100) + 100}`;
      for (let i = 0; i < 10; i += 1) {
        const req = new NextRequest(
          "https://vjc.my.id/api/admin/articles/auto-cron",
          {
            method: "POST",
            headers: {
              "x-real-ip": ip,
              "x-cron-secret": "wrong-secret",
            },
          }
        );
        const res = await POST(req);
        assert.equal(res.status, 401);
      }

      const blockedReq = new NextRequest(
        "https://vjc.my.id/api/admin/articles/auto-cron",
        {
          method: "POST",
          headers: {
            "x-real-ip": ip,
            "x-cron-secret": "wrong-secret",
          },
        }
      );
      const blockedRes = await POST(blockedReq);
      assert.equal(blockedRes.status, 429);
      assert.ok(blockedRes.headers.get("Retry-After"));
    } finally {
      if (prevSecret === undefined) {
        delete process.env.CRON_SECRET;
      } else {
        process.env.CRON_SECRET = prevSecret;
      }
    }
  });
});
