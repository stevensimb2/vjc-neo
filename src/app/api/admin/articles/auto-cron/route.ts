import crypto from "crypto";
import { ArticleStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAndSaveArticle } from "@/lib/ai-writer";
import { checkPersistentRateLimit } from "@/lib/rate-limit";
import { redactSecrets } from "@/lib/settings";

const cronBodySchema = z
  .object({
    seedKeyword: z.string().trim().max(200).optional(),
    targetArea: z.string().trim().max(120).optional(),
    category: z.string().trim().max(100).optional(),
  })
  .optional();

function extractCronToken(request: NextRequest): string | null {
  const headerToken = request.headers.get("x-cron-secret")?.trim();
  if (headerToken) return headerToken;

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

export async function POST(request: NextRequest) {
  const rateLimit = await checkPersistentRateLimit(request, {
    namespace: "admin-auto-cron",
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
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

  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured." },
      { status: 500 }
    );
  }

  const providedToken = extractCronToken(request);
  if (!providedToken || !isSecretMatch(providedToken, expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody: unknown = await request.json().catch(() => undefined);
    const parsed = cronBodySchema.safeParse(rawBody);
    const input = parsed.success ? parsed.data : undefined;

    const result = await generateAndSaveArticle({
      seedKeyword: input?.seedKeyword,
      targetArea: input?.targetArea,
      category: input?.category,
      status: ArticleStatus.PUBLISHED,
    });

    return NextResponse.json(
      {
        ok: true,
        article: {
          id: result.article.id,
          slug: result.article.slug,
          title: result.article.title,
          status: result.article.status,
          category: result.article.category,
          targetArea: result.article.targetArea,
          createdAt: result.article.createdAt.toISOString(),
        },
        wordCount: result.wordCount,
        chosenTopic: result.chosenTopic,
      },
      { status: 201 }
    );
  } catch (error) {
    const safeMsg =
      error instanceof Error
        ? redactSecrets(error.message)
        : "Gagal menjalankan auto-generate artikel harian.";
    console.error("[admin/articles/auto-cron POST] Error:", safeMsg);
    return NextResponse.json(
      {
        error: "Gagal menjalankan auto-generate artikel harian.",
      },
      { status: 500 }
    );
  }
}
