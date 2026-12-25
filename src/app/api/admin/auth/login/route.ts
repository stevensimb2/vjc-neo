import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSessionCookie,
  MAX_PASSWORD_LENGTH,
  runDummyPasswordCheck,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin } from "@/lib/csrf";
import {
  checkPersistentRateLimit,
  checkPersistentRateLimitByKey,
  type RateLimitResult,
} from "@/lib/rate-limit";
import { redactSecrets } from "@/lib/settings";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, "Email terlalu panjang.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(MAX_PASSWORD_LENGTH, "Kata sandi terlalu panjang."),
});

function rateLimitExceededResponse(rateLimit: RateLimitResult): NextResponse {
  return NextResponse.json(
    { error: "Terlalu banyak percobaan masuk. Coba lagi nanti." },
    {
      status: 429,
      headers: {
        "Retry-After": String(rateLimit.retryAfterSeconds),
        "X-RateLimit-Limit": String(rateLimit.limit),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateLimit = await checkPersistentRateLimit(request, {
    namespace: "admin-login",
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return rateLimitExceededResponse(rateLimit);
  }

  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const emailRateLimit = await checkPersistentRateLimitByKey(email, {
      namespace: "admin-login-email",
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!emailRateLimit.allowed) {
      return rateLimitExceededResponse(emailRateLimit);
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });

    if (!user) {
      await runDummyPasswordCheck(parsed.data.password);
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    await createAdminSessionCookie({
      userId: user.id,
      email: user.email,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(
      "[admin/auth/login] Error:",
      error instanceof Error ? redactSecrets(error.message) : "Unknown error"
    );
    return NextResponse.json(
      { error: "Terjadi kesalahan saat masuk. Periksa koneksi database." },
      { status: 500 }
    );
  }
}
