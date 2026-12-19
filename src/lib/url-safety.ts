import dns from "dns/promises";
import net from "net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata",
  "metadata.google.internal",
  "metadata.goog",
  "metadata.azure.com",
  "instance-data",
  "instance-data.ec2.internal",
]);

const BLOCKED_HOST_SUFFIXES = [
  ".localhost",
  ".local",
  ".localdomain",
  ".internal",
  ".home.arpa",
];

function isBlockedIpv4Bytes(a: number, b: number, c: number, d: number): boolean {
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8 (RFC1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (Loopback)
  if (a === 168 && b === 63 && c === 129 && d === 16) return true; // Azure WireServer
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (Link-local & Cloud IMDS)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918)
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918)
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // Multicast (224/4) & Reserved/Broadcast (240/4)
  return false;
}

function parseIpv4(ip: string): [number, number, number, number] | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return [nums[0], nums[1], nums[2], nums[3]];
}

function parseIpv6Groups(ip: string): number[] | null {
  const clean = ip.toLowerCase();
  if (clean.includes("%")) return null;

  const doubleColonParts = clean.split("::");
  if (doubleColonParts.length > 2) return null;

  const expandSegment = (segment: string): number[] | null => {
    if (!segment) return [];
    const tokens = segment.split(":");
    const groups: number[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (token.includes(".")) {
        if (i !== tokens.length - 1) return null;
        const v4 = parseIpv4(token);
        if (!v4) return null;
        groups.push((v4[0] << 8) | v4[1], (v4[2] << 8) | v4[3]);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        groups.push(parseInt(token, 16));
      }
    }
    return groups;
  };

  if (doubleColonParts.length === 1) {
    const groups = expandSegment(doubleColonParts[0]);
    return groups && groups.length === 8 ? groups : null;
  }

  const left = expandSegment(doubleColonParts[0]);
  const right = expandSegment(doubleColonParts[1]);
  if (!left || !right) return null;
  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;
  return [...left, ...new Array<number>(missing).fill(0), ...right];
}

export function isBlockedIpAddress(ip: string): boolean {
  const stripped = ip.trim().replace(/^\[|\]$/g, "");
  const ipVersion = net.isIP(stripped);
  if (ipVersion === 4) {
    const v4 = parseIpv4(stripped);
    if (!v4) return true;
    return isBlockedIpv4Bytes(v4[0], v4[1], v4[2], v4[3]);
  }
  if (ipVersion === 6) {
    const g = parseIpv6Groups(stripped);
    if (!g) return true;

    const firstFiveZero =
      g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0;

    // Unspecified (::), Loopback (::1), IPv4-compatible (::/96)
    if (firstFiveZero && g[5] === 0) return true;
    // IPv4-mapped (::ffff:0:0/96)
    if (firstFiveZero && g[5] === 0xffff) {
      return isBlockedIpv4Bytes(
        g[6] >> 8,
        g[6] & 0xff,
        g[7] >> 8,
        g[7] & 0xff
      );
    }
    // IPv4-translated (::ffff:0:0:0/96)
    if (
      g[0] === 0 &&
      g[1] === 0 &&
      g[2] === 0 &&
      g[3] === 0 &&
      g[4] === 0xffff &&
      g[5] === 0
    ) {
      return true;
    }
    // NAT64 (64:ff9b::/96 and 64:ff9b:1::/48)
    if (g[0] === 0x0064 && g[1] === 0xff9b) return true;
    // Discard (100::/64)
    if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return true;
    // Teredo (2001:0000::/32) and Documentation (2001:db8::/32)
    if (g[0] === 0x2001 && (g[1] === 0x0000 || g[1] === 0x0db8)) return true;
    // 6to4 (2002::/16)
    if (g[0] === 0x2002) return true;
    // Unique Local (fc00::/7)
    if ((g[0] & 0xfe00) === 0xfc00) return true;
    // Link-Local (fe80::/10) and Site-Local (fec0::/10)
    if ((g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0) return true;
    // Multicast (ff00::/8)
    if ((g[0] & 0xff00) === 0xff00) return true;

    return false;
  }

  return true;
}

export function validateExternalBaseUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error("URL tidak boleh kosong.");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Format URL tidak valid. Gunakan URL http:// atau https://.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("URL harus menggunakan protokol http:// atau https://.");
  }

  if (parsed.username || parsed.password) {
    throw new Error("URL tidak boleh menyertakan kredensial (user:pass@).");
  }

  const rawHost = parsed.hostname.toLowerCase();
  const normalizedHost = rawHost.replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!normalizedHost || normalizedHost.includes("%")) {
    throw new Error("Hostname URL tidak valid.");
  }

  if (
    BLOCKED_HOSTNAMES.has(normalizedHost) ||
    BLOCKED_HOST_SUFFIXES.some((suffix) => normalizedHost.endsWith(suffix))
  ) {
    throw new Error("URL menuju host internal atau lokal tidak diizinkan.");
  }

  const ipVersion = net.isIP(normalizedHost);
  if (ipVersion !== 0) {
    if (isBlockedIpAddress(normalizedHost)) {
      throw new Error(
        "URL menuju alamat IP privat, loopback, link-local, atau metadata cloud tidak diizinkan."
      );
    }
    return parsed;
  }

  // Block single-label internal service hostnames (e.g. http://postgres:5432)
  if (!normalizedHost.includes(".")) {
    throw new Error("URL harus menggunakan nama domain publik yang valid.");
  }

  return parsed;
}

export async function assertSafeExternalUrlWithDns(rawUrl: string): Promise<URL> {
  const parsed = validateExternalBaseUrl(rawUrl);
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");

  if (net.isIP(host) !== 0) {
    return parsed;
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error("Hostname FREELLM_BASE_URL tidak dapat diresolusi melalui DNS.");
  }

  if (!records || records.length === 0) {
    throw new Error("Hostname FREELLM_BASE_URL tidak memiliki catatan DNS yang valid.");
  }

  for (const record of records) {
    if (isBlockedIpAddress(record.address)) {
      throw new Error(
        "FREELLM_BASE_URL mengarah ke alamat IP internal, loopback, atau metadata cloud yang diblokir."
      );
    }
  }

  return parsed;
}

export function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(trimmed)
      ? `https://${trimmed}`
      : null;

  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
