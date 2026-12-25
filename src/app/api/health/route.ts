import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const DB_CHECK_TIMEOUT_MS = 2500;

function extractHealthToken(request: NextRequest): string | null {
  const healthHeader = request.headers.get("x-health-secret")?.trim();
  if (healthHeader) return healthHeader;

  const cronHeader = request.headers.get("x-cron-secret")?.trim();
  if (cronHeader) return cronHeader;

  const authHeader = request.headers.get("authorization")?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim() || null;
  }

  return null;
}

function isSecretMatch(provided: string, expected: string): boolean {
  const providedDigest = crypto.createHash("sha256").update(provided, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

async function pingDatabase(): Promise<number> {
  const startedAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      prisma.setting.findFirst({ select: { key: true } }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("DB health check timed out")),
          DB_CHECK_TIMEOUT_MS
        );
      }),
    ]);
    return Date.now() - startedAt;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const check = request.nextUrl.searchParams.get("check");
  const deep = request.nextUrl.searchParams.get("deep");
  const shouldCheckDb = check === "db" || deep === "1";

  const headers = { "Cache-Control": "no-store" };

  if (!shouldCheckDb) {
    return NextResponse.json(
      {
        ok: true,
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers }
    );
  }

  const rateLimit = checkRateLimit(request, {
    namespace: "health-db",
    limit: 10,
    windowMs: 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  const expectedSecret =
    process.env.HEALTH_CHECK_SECRET?.trim() || process.env.CRON_SECRET?.trim();
  if (expectedSecret) {
    const provided = extractHealthToken(request);
    if (!provided || !isSecretMatch(provided, expectedSecret)) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401, headers }
      );
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers }
    );
  }

  try {
    const latencyMs = await pingDatabase();
    return NextResponse.json(
      {
        ok: true,
        db: "ok",
        latencyMs,
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        db: "error",
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers }
    );
  }
}
