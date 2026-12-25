import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { signAdminSession, verifyAdminSession } from "./auth";

function withAuthEnv(secret: string | undefined, fn: () => void): void {
  const prevSecret = process.env.AUTH_SECRET;
  if (secret === undefined) {
    delete process.env.AUTH_SECRET;
  } else {
    process.env.AUTH_SECRET = secret;
  }
  try {
    fn();
  } finally {
    if (prevSecret === undefined) {
      delete process.env.AUTH_SECRET;
    } else {
      process.env.AUTH_SECRET = prevSecret;
    }
  }
}

describe("admin session token signing and verification", () => {
  it("signs and verifies a valid session token", () => {
    withAuthEnv("test-secret-for-unit-suite-1234567890", () => {
      const token = signAdminSession({
        userId: "admin_1",
        email: "admin@vjc.my.id",
      });

      const verified = verifyAdminSession(token);
      assert.ok(verified);
      assert.equal(verified.userId, "admin_1");
      assert.equal(verified.email, "admin@vjc.my.id");
      assert.ok(verified.exp > Math.floor(Date.now() / 1000));
    });
  });

  it("rejects a token with a tampered payload", () => {
    withAuthEnv("test-secret-for-unit-suite-1234567890", () => {
      const token = signAdminSession({
        userId: "admin_1",
        email: "admin@vjc.my.id",
      });
      const [, signature] = token.split(".");
      const forgedPayload = Buffer.from(
        JSON.stringify({
          userId: "superadmin_999",
          email: "attacker@evil.example",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
        "utf8"
      ).toString("base64url");

      assert.equal(verifyAdminSession(`${forgedPayload}.${signature}`), null);
    });
  });

  it("rejects a token with a tampered signature", () => {
    withAuthEnv("test-secret-for-unit-suite-1234567890", () => {
      const token = signAdminSession({
        userId: "admin_1",
        email: "admin@vjc.my.id",
      });
      const [encoded, signature] = token.split(".");
      const flippedChar = signature[0] === "A" ? "B" : "A";
      const badSignature = `${flippedChar}${signature.slice(1)}`;

      assert.equal(verifyAdminSession(`${encoded}.${badSignature}`), null);
    });
  });

  it("rejects a token signed with a different AUTH_SECRET", () => {
    let token = "";
    withAuthEnv("secret-one-for-signing", () => {
      token = signAdminSession({
        userId: "admin_1",
        email: "admin@vjc.my.id",
      });
    });

    withAuthEnv("secret-two-for-verifying", () => {
      assert.equal(verifyAdminSession(token), null);
    });
  });

  it("rejects expired tokens", () => {
    withAuthEnv("test-secret-for-unit-suite-1234567890", () => {
      const originalNow = Date.now;
      let fakeNow = 1_700_000_000_000;
      Date.now = () => fakeNow;

      try {
        const token = signAdminSession({
          userId: "admin_1",
          email: "admin@vjc.my.id",
        });
        assert.ok(verifyAdminSession(token));

        // Advance beyond the 7-day TTL
        fakeNow += 8 * 24 * 60 * 60 * 1000;
        assert.equal(verifyAdminSession(token), null);
      } finally {
        Date.now = originalNow;
      }
    });
  });

  it("rejects malformed and oversized tokens", () => {
    withAuthEnv("test-secret-for-unit-suite-1234567890", () => {
      assert.equal(verifyAdminSession(""), null);
      assert.equal(verifyAdminSession("no-dot-separator"), null);
      assert.equal(verifyAdminSession("a.b.c"), null);
      assert.equal(verifyAdminSession("."), null);
      assert.equal(verifyAdminSession(`${"a".repeat(5000)}.sig`), null);
    });
  });
});
