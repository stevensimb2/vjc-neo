import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decryptSecret,
  encryptSecret,
  maskSecretValue,
  redactSecrets,
} from "./settings";

describe("settings encryption helpers", () => {
  it("round-trips encrypted secrets and uses a fresh random IV each time", () => {
    const plain = "sk-vjc-super-secret-value-12345";
    const first = encryptSecret(plain);
    const second = encryptSecret(plain);

    assert.ok(first.startsWith("enc:v1:"));
    assert.notEqual(first, second);
    assert.equal(decryptSecret(first), plain);
    assert.equal(decryptSecret(second), plain);
  });

  it("returns empty string for empty input and leaves legacy plaintext untouched", () => {
    assert.equal(encryptSecret(""), "");
    assert.equal(decryptSecret(""), "");
    assert.equal(decryptSecret("legacy-plain"), "legacy-plain");
  });

  it("rejects tampered ciphertext and malformed payloads", () => {
    const encrypted = encryptSecret("sensitive-token-abc");
    const parts = encrypted.split(":");
    const lastHex = parts[4];
    const flipped =
      (lastHex.startsWith("0") ? "1" : "0") + lastHex.slice(1);
    const tampered = `${parts.slice(0, 4).join(":")}:${flipped}`;

    assert.throws(() => decryptSecret(tampered));
    assert.throws(() => decryptSecret("enc:v1:bad-format"));
    assert.throws(() => decryptSecret("enc:v1:zz:yy:xx"));
  });
});

describe("maskSecretValue", () => {
  it("handles empty, short, and long secret values", () => {
    assert.deepEqual(maskSecretValue("   "), {
      hasValue: false,
      maskedPreview: "",
    });
    assert.deepEqual(maskSecretValue("short-key"), {
      hasValue: true,
      maskedPreview: "••••••••",
    });
    assert.deepEqual(maskSecretValue("1234567890abcdef"), {
      hasValue: true,
      maskedPreview: "••••••••cdef",
    });
  });
});

describe("redactSecrets", () => {
  it("redacts known secrets and common credential patterns", () => {
    const raw =
      "Error calling https://api.telegram.org/bot123456:AAHxyz_123/sendMessage with Authorization: Bearer tok_abc123 endpoint=https://x;accesskey=SECRETKEY99 &key=AIzaFakeKey my-secret-val";
    const cleaned = redactSecrets(raw, ["my-secret-val"]);

    assert.equal(cleaned.includes("AAHxyz_123"), false);
    assert.equal(cleaned.includes("tok_abc123"), false);
    assert.equal(cleaned.includes("SECRETKEY99"), false);
    assert.equal(cleaned.includes("AIzaFakeKey"), false);
    assert.equal(cleaned.includes("my-secret-val"), false);
    assert.equal(cleaned.includes("[REDACTED]"), true);
  });
});
