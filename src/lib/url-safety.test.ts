import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isBlockedIpAddress,
  sanitizeHttpUrl,
  validateExternalBaseUrl,
} from "./url-safety";

describe("isBlockedIpAddress", () => {
  it("blocks private, loopback, link-local, CGNAT, and unspecified IPv4 addresses", () => {
    const blocked = [
      "0.0.0.0",
      "10.0.0.1",
      "100.64.0.1",
      "127.0.0.1",
      "169.254.169.254",
      "172.16.0.5",
      "172.31.255.254",
      "192.168.1.10",
      "224.0.0.1",
      "240.0.0.1",
    ];
    for (const ip of blocked) {
      assert.equal(isBlockedIpAddress(ip), true, `Expected ${ip} to be blocked`);
    }
  });

  it("allows public IPv4 addresses", () => {
    const allowed = ["1.1.1.1", "8.8.8.8", "93.184.216.34", "172.32.0.1"];
    for (const ip of allowed) {
      assert.equal(isBlockedIpAddress(ip), false, `Expected ${ip} to be allowed`);
    }
  });

  it("blocks loopback, ULA, link-local, and IPv4-mapped private IPv6 addresses", () => {
    const blocked = [
      "::",
      "::1",
      "fc00::1",
      "fd12:3456::1",
      "fe80::1",
      "::ffff:127.0.0.1",
      "::ffff:169.254.169.254",
      "::ffff:192.168.0.1",
    ];
    for (const ip of blocked) {
      assert.equal(isBlockedIpAddress(ip), true, `Expected ${ip} to be blocked`);
    }
  });

  it("allows public IPv6 addresses", () => {
    assert.equal(isBlockedIpAddress("2606:4700:4700::1111"), false);
  });
});

describe("validateExternalBaseUrl", () => {
  it("allows valid external https URLs", () => {
    const url = validateExternalBaseUrl("https://api.example.com/v1");
    assert.equal(url.hostname, "api.example.com");
    assert.equal(url.protocol, "https:");
  });

  it("rejects localhost, internal suffixes, credentials, and non-http schemes", () => {
    assert.throws(() => validateExternalBaseUrl("http://localhost:8080/v1"));
    assert.throws(() => validateExternalBaseUrl("https://service.local/api"));
    assert.throws(() => validateExternalBaseUrl("https://169.254.169.254/latest"));
    assert.throws(() => validateExternalBaseUrl("https://user:pass@example.com/v1"));
    assert.throws(() => validateExternalBaseUrl("file:///etc/passwd"));
  });
});

describe("sanitizeHttpUrl", () => {
  it("blocks dangerous schemes and preserves http/https URLs", () => {
    assert.equal(sanitizeHttpUrl("javascript:alert(1)"), null);
    assert.equal(sanitizeHttpUrl("data:text/html,hi"), null);
    assert.equal(sanitizeHttpUrl("not a url"), null);
    assert.equal(
      sanitizeHttpUrl("https://vjc.my.id/paket"),
      "https://vjc.my.id/paket"
    );
    assert.equal(
      sanitizeHttpUrl("http://example.com"),
      "http://example.com/"
    );
  });
});
