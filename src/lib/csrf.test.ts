import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertSameOrigin } from "./csrf";

function makeRequest(
  headers: Record<string, string> = {},
  url = "https://vjc.my.id/api/admin/articles"
): Request {
  return new Request(url, {
    method: "POST",
    headers,
  });
}

function withEnv(
  overrides: Record<string, string | undefined>,
  fn: () => void
): void {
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
    fn();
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

describe("assertSameOrigin", () => {
  it("allows matching Origin and Host", () => {
    withEnv({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: undefined }, () => {
      const req = makeRequest({
        host: "vjc.my.id",
        origin: "https://vjc.my.id",
      });
      assert.equal(assertSameOrigin(req), true);
    });
  });

  it("allows Origin matching NEXT_PUBLIC_SITE_URL even when proxy Host differs", () => {
    withEnv(
      {
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://vjc.my.id",
      },
      () => {
        const req = makeRequest({
          host: "vjc-app.internal.azurecontainerapps.io",
          origin: "https://vjc.my.id",
        });
        assert.equal(assertSameOrigin(req), true);
      }
    );
  });

  it("allows Sec-Fetch-Site: same-origin when Origin is absent", () => {
    withEnv({ NODE_ENV: "production" }, () => {
      const req = makeRequest({
        host: "vjc.my.id",
        "sec-fetch-site": "same-origin",
      });
      assert.equal(assertSameOrigin(req), true);
    });
  });

  it("rejects cross-origin Origin in both development and production", () => {
    for (const nodeEnv of ["development", "production"]) {
      withEnv(
        { NODE_ENV: nodeEnv, NEXT_PUBLIC_SITE_URL: "https://vjc.my.id" },
        () => {
          const crossOrigin = makeRequest({
            host: "vjc.my.id",
            origin: "https://evil.example",
          });
          assert.equal(assertSameOrigin(crossOrigin), false);

          const suffixSpoof = makeRequest({
            host: "vjc.my.id",
            origin: "https://vjc.my.id.evil.example",
          });
          assert.equal(assertSameOrigin(suffixSpoof), false);

          const nullOrigin = makeRequest({
            host: "vjc.my.id",
            origin: "null",
          });
          assert.equal(assertSameOrigin(nullOrigin), false);

          const mismatchedWithSecFetch = makeRequest({
            host: "vjc.my.id",
            origin: "https://evil.example",
            "sec-fetch-site": "same-origin",
          });
          assert.equal(assertSameOrigin(mismatchedWithSecFetch), false);
        }
      );
    }
  });

  it("rejects port mismatches on localhost", () => {
    withEnv({ NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: undefined }, () => {
      const samePort = makeRequest(
        { host: "localhost:3000", origin: "http://localhost:3000" },
        "http://localhost:3000/api/admin/articles"
      );
      const diffPort = makeRequest(
        { host: "localhost:3000", origin: "http://localhost:4000" },
        "http://localhost:3000/api/admin/articles"
      );

      assert.equal(assertSameOrigin(samePort), true);
      assert.equal(assertSameOrigin(diffPort), false);
    });
  });

  it("skips missing Origin/Sec-Fetch-Site only in non-production", () => {
    withEnv({ NODE_ENV: "development" }, () => {
      const curlReq = makeRequest({ host: "localhost:3000" });
      assert.equal(assertSameOrigin(curlReq), true);
    });

    withEnv({ NODE_ENV: "production" }, () => {
      const curlReq = makeRequest({ host: "vjc.my.id" });
      assert.equal(assertSameOrigin(curlReq), false);
    });
  });

  it("rejects Sec-Fetch-Site: cross-site when Origin is absent", () => {
    for (const nodeEnv of ["development", "production"]) {
      withEnv({ NODE_ENV: nodeEnv }, () => {
        const req = makeRequest({
          host: "vjc.my.id",
          "sec-fetch-site": "cross-site",
        });
        assert.equal(assertSameOrigin(req), false);
      });
    }
  });
});
