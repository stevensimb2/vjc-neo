import { NextRequest, NextResponse } from "next/server";

const ADMIN_SESSION_COOKIE = "vjc_admin_session";
const MAX_SESSION_TOKEN_LENGTH = 4096;

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return "dev-insecure-vjc-auth-secret-change-me";
}

function base64UrlToUint8Array(base64url: string): Uint8Array | null {
  try {
    const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function verifyAdminSessionEdge(token: string): Promise<boolean> {
  if (!token || token.length > MAX_SESSION_TOKEN_LENGTH) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const secret = getAuthSecret();
  if (!secret) return false;

  try {
    const sigBytes = base64UrlToUint8Array(signature);
    const payloadBytes = base64UrlToUint8Array(encoded);
    if (!sigBytes || !payloadBytes) return false;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedBuf = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(encoded)
    );
    const expectedBytes = new Uint8Array(expectedBuf);
    if (!timingSafeEqualBytes(sigBytes, expectedBytes)) return false;

    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      userId?: unknown;
      email?: unknown;
      exp?: unknown;
    };

    if (
      typeof parsed.userId !== "string" ||
      parsed.userId.length === 0 ||
      typeof parsed.email !== "string" ||
      parsed.email.length === 0 ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp)
    ) {
      return false;
    }

    return parsed.exp >= Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token || !(await verifyAdminSessionEdge(token))) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
