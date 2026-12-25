import { ArticleStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import { generateAndSaveArticle } from "@/lib/ai-writer";
import { redactSecrets } from "@/lib/settings";

const generateRequestSchema = z
  .object({
    seedKeyword: z.string().trim().max(200).optional(),
    targetArea: z.string().trim().max(120).optional(),
    category: z.string().trim().max(100).optional(),
    autoPublish: z.boolean().optional(),
  })
  .optional();

export const POST = withAdminGuard(
  async (request: NextRequest) => {
    try {
      const rawBody: unknown = await request.json().catch(() => undefined);
      const parsed = generateRequestSchema.safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ||
              "Parameter generate tidak valid.",
          },
          { status: 400 }
        );
      }

      const input = parsed.data;
      const result = await generateAndSaveArticle({
        seedKeyword: input?.seedKeyword,
        targetArea: input?.targetArea,
        category: input?.category,
        status: input?.autoPublish
          ? ArticleStatus.PUBLISHED
          : ArticleStatus.DRAFT,
      });

      return NextResponse.json(
        {
          ok: true,
          article: {
            ...result.article,
            wordCount: result.wordCount,
            createdAt: result.article.createdAt.toISOString(),
            updatedAt: result.article.updatedAt.toISOString(),
          },
          wordCount: result.wordCount,
          chosenTopic: result.chosenTopic,
        },
        { status: 201 }
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? redactSecrets(error.message)
          : "Gagal membuat artikel dengan AI.";
      console.error("[admin/articles/generate POST] Error:", message);
      const isClientError =
        /belum dikonfigurasi|tidak valid|tidak diizinkan|diblokir|DNS/i.test(
          message
        );
      return NextResponse.json(
        { error: message },
        { status: isClientError ? 400 : 500 }
      );
    }
  },
  {
    rateLimit: {
      namespace: "admin-article-generate",
      limit: 10,
      windowMs: 10 * 60 * 1000,
      errorMessage:
        "Batas generate artikel tercapai. Silakan tunggu beberapa menit sebelum mencoba lagi.",
    },
  }
);
