import { ArticleStatus, Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import {
  ensureUniqueSlug,
  serializeArticle,
  validateFaqJsonString,
} from "@/lib/article-utils";
import { prisma } from "@/lib/prisma";

const patchArticleSchema = z.object({
  title: z.string().trim().min(5).max(250).optional(),
  slug: z.string().trim().min(2).max(150).optional(),
  metaTitle: z.string().trim().max(160).nullable().optional(),
  metaDescription: z.string().trim().max(350).nullable().optional(),
  keywords: z.string().trim().max(500).nullable().optional(),
  category: z.string().trim().max(100).nullable().optional(),
  targetArea: z.string().trim().max(120).nullable().optional(),
  contentMarkdown: z.string().trim().min(20).max(200_000).optional(),
  faqJson: z.string().max(50_000).nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export const GET = withAdminGuard<RouteContext>(
  async (_request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      const article = await prisma.article.findUnique({ where: { id } });
      if (!article) {
        return NextResponse.json(
          { error: "Artikel tidak ditemukan." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        article: serializeArticle(article),
      });
    } catch (error) {
      console.error("[admin/articles/[id] GET] Error:", error);
      return NextResponse.json(
        { error: "Gagal memuat artikel." },
        { status: 500 }
      );
    }
  }
);

export const PATCH = withAdminGuard<RouteContext>(
  async (request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      const body: unknown = await request.json().catch(() => null);
      const parsed = patchArticleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
          },
          { status: 400 }
        );
      }

      const input = parsed.data;
      const data: Prisma.ArticleUpdateInput = {};

      if (input.title !== undefined) data.title = input.title;
      if (input.slug !== undefined) {
        data.slug = await ensureUniqueSlug(input.slug, id);
      }
      if (input.metaTitle !== undefined) data.metaTitle = input.metaTitle || null;
      if (input.metaDescription !== undefined) {
        data.metaDescription = input.metaDescription || null;
      }
      if (input.keywords !== undefined) data.keywords = input.keywords || null;
      if (input.category !== undefined) data.category = input.category || null;
      if (input.targetArea !== undefined) {
        data.targetArea = input.targetArea || null;
      }
      if (input.contentMarkdown !== undefined) {
        data.contentMarkdown = input.contentMarkdown;
      }
      if (input.faqJson !== undefined) {
        try {
          data.faqJson = validateFaqJsonString(input.faqJson);
        } catch (err) {
          return NextResponse.json(
            {
              error:
                err instanceof Error ? err.message : "Format faqJson tidak valid.",
            },
            { status: 400 }
          );
        }
      }
      if (input.status !== undefined) {
        data.status =
          input.status === "PUBLISHED"
            ? ArticleStatus.PUBLISHED
            : ArticleStatus.DRAFT;
      }

      const updated = await prisma.article.update({
        where: { id },
        data,
      });

      return NextResponse.json({
        ok: true,
        article: serializeArticle(updated),
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return NextResponse.json(
          { error: "Artikel tidak ditemukan." },
          { status: 404 }
        );
      }
      console.error("[admin/articles/[id] PATCH] Error:", error);
      return NextResponse.json(
        { error: "Gagal memperbarui artikel." },
        { status: 500 }
      );
    }
  }
);

export const DELETE = withAdminGuard<RouteContext>(
  async (_request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      await prisma.article.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return NextResponse.json(
          { error: "Artikel tidak ditemukan." },
          { status: 404 }
        );
      }
      console.error("[admin/articles/[id] DELETE] Error:", error);
      return NextResponse.json(
        { error: "Gagal menghapus artikel." },
        { status: 500 }
      );
    }
  }
);
