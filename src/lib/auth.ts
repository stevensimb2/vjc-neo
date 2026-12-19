import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "vjc_admin_session";
export const MAX_PASSWORD_LENGTH = 128;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_SESSION_TOKEN_LENGTH = 4096;
// Precomputed cost-12 bcrypt hash used to equalize login latency for unknown emails
const DUMMY_PASSWORD_HASH =
  "$2a$12$C6UzMDM.H6dfI/f/IKcEeO7e.b0S7V.nH9t0H7F1b9fK0cF6fN1bG";

export interface AdminSessionPayload {
  userId: string;
  email: string;
  exp: number;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable is required in production.");
  }
  return "dev-insecure-vjc-auth-secret-change-me";
}

function computeSignature(data: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
}

export function signAdminSession(payload: {
  userId: string;
  email: string;
}): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const fullPayload: AdminSessionPayload = {
    userId: payload.userId,
    email: payload.email,
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const signature = computeSignature(encoded);
  return `${encoded}.${signature}`;
}

export function verifyAdminSession(token: string): AdminSessionPayload | null {
  try {
    if (!token || token.length > MAX_SESSION_TOKEN_LENGTH) return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    if (!encoded || !signature) return null;

    const expected = computeSignature(encoded);
    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSessionPayload;

    if (
      typeof parsed.userId !== "string" ||
      parsed.userId.length === 0 ||
      typeof parsed.email !== "string" ||
      parsed.email.length === 0 ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp)
    ) {
      return null;
    }

    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function createAdminSessionCookie(payload: {
  userId: string;
  email: string;
}): Promise<void> {
  const token = signAdminSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminSession(token);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  if (
    !password ||
    password.length > MAX_PASSWORD_LENGTH ||
    !passwordHash
  ) {
    return false;
  }
  return bcrypt.compare(password, passwordHash);
}

export async function runDummyPasswordCheck(password: string): Promise<void> {
  const bounded = password.slice(0, MAX_PASSWORD_LENGTH) || "invalid";
  await bcrypt.compare(bounded, DUMMY_PASSWORD_HASH).catch(() => false);
}
