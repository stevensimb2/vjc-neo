import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "./route";

describe("POST /api/public/leads origin protection", () => {
  it("rejects cross-origin requests in production with 403", async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.NEXT_PUBLIC_SITE_URL = "https://vensjayacomputindo.com";

    try {
      const crossOriginReq = new NextRequest(
        "https://vensjayacomputindo.com/api/public/leads",
        {
          method: "POST",
          headers: {
            host: "vensjayacomputindo.com",
            origin: "https://evil.example",
            "content-type": "application/json",
          },
          body: JSON.stringify({ name: "Test", phone: "08123456789" }),
        }
      );
      const crossOriginRes = await POST(crossOriginReq);
      assert.equal(crossOriginRes.status, 403);

      const crossSiteFetchReq = new NextRequest(
        "https://vensjayacomputindo.com/api/public/leads",
        {
          method: "POST",
          headers: {
            host: "vensjayacomputindo.com",
            "sec-fetch-site": "cross-site",
            "content-type": "application/json",
          },
          body: JSON.stringify({ name: "Test", phone: "08123456789" }),
        }
      );
      const crossSiteRes = await POST(crossSiteFetchReq);
      assert.equal(crossSiteRes.status, 403);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
      if (prevSiteUrl === undefined) {
        delete process.env.NEXT_PUBLIC_SITE_URL;
      } else {
        process.env.NEXT_PUBLIC_SITE_URL = prevSiteUrl;
      }
    }
  });
});
