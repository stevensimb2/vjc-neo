import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET } from "./route";

async function withEnv(
  overrides: Record<string, string | undefined>,
  fn: () => Promise<void>
): Promise<void> {
  const previous = new Map<string, string | undefined>();
  for (const [key, value] of Object.entries(overrides)) {
    previous.set(key, process.env[key]);
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  try {
    await fn();
  } finally {
    for (const [key, value] of previous.entries()) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

describe("GET /api/health", () => {
  it("allows unauthenticated shallow health probes", async () => {
    const req = new NextRequest("https://vjc.my.id/api/health");
    const res = await GET(req);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; timestamp: string };
    assert.equal(body.ok, true);
    assert.ok(typeof body.timestamp === "string");
  });

  it("rejects unauthenticated deep DB checks when secret is configured", async () => {
    await withEnv(
      { HEALTH_CHECK_SECRET: "super-secret-health-token", CRON_SECRET: undefined },
      async () => {
        const noHeader = new NextRequest(
          "https://vjc.my.id/api/health?check=db",
          { headers: { "x-real-ip": "198.51.100.101" } }
        );
        assert.equal((await GET(noHeader)).status, 401);

        const wrongHeader = new NextRequest(
          "https://vjc.my.id/api/health?deep=1",
          {
            headers: {
              "x-real-ip": "198.51.100.102",
              "x-health-secret": "wrong-token",
            },
          }
        );
        assert.equal((await GET(wrongHeader)).status, 401);
      }
    );
  });

  it("fails closed in production when no health or cron secret is configured", async () => {
    await withEnv(
      {
        NODE_ENV: "production",
        HEALTH_CHECK_SECRET: undefined,
        CRON_SECRET: undefined,
      },
      async () => {
        const req = new NextRequest("https://vjc.my.id/api/health?check=db", {
          headers: { "x-real-ip": "198.51.100.103" },
        });
        assert.equal((await GET(req)).status, 401);
      }
    );
  });

  it("rate-limits repeated deep DB health checks per IP", async () => {
    await withEnv(
      { HEALTH_CHECK_SECRET: "rate-limit-health-secret" },
      async () => {
        const ip = `198.51.100.${Math.floor(Math.random() * 100) + 120}`;
        for (let i = 0; i < 10; i += 1) {
          const req = new NextRequest("https://vjc.my.id/api/health?check=db", {
            headers: { "x-real-ip": ip },
          });
          assert.equal((await GET(req)).status, 401);
        }

        const blocked = new NextRequest(
          "https://vjc.my.id/api/health?check=db",
          { headers: { "x-real-ip": ip } }
        );
        const res = await GET(blocked);
        assert.equal(res.status, 429);
        assert.ok(res.headers.get("Retry-After"));
      }
    );
  });
});
