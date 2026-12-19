import { ArticleStatus, Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { countWords, slugify } from "@/lib/ai-writer";
import { prisma } from "@/lib/prisma";

const faqItemSchema = z.object({
  question: z.string().trim().min(1).max(500),
  answer: z.string().trim().min(1).max(2000),
});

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

function validateFaqJsonString(raw: string | null): string | null {
  if (!raw || !raw.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Format faqJson harus berupa JSON array yang valid.");
  }
  const checked = z.array(faqItemSchema).safeParse(parsed);
  if (!checked.success) {
    throw new Error("Setiap item FAQ harus memiliki question dan answer.");
  }
  return checked.data.length > 0 ? JSON.stringify(checked.data) : null;
}

async function ensureUniqueSlugExcluding(
  rawSlug: string,
  excludeId: string
): Promise<string> {
  const base = slugify(rawSlug);
  const conflict = await prisma.article.findFirst({
    where: {
      slug: base,
      id: { not: excludeId },
    },
    select: { id: true },
  });
  if (!conflict) return base;

  let suffix = 2;
  while (suffix <= 50) {
    const candidate = `${base}-${suffix}`;
    const found = await prisma.article.findFirst({
      where: {
        slug: candidate,
        id: { not: excludeId },
      },
      select: { id: true },
    });
    if (!found) return candidate;
    suffix += 1;
  }
  return `${base}-${Date.now()}`;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
      article: {
        ...article,
        wordCount: countWords(article.contentMarkdown),
        createdAt: article.createdAt.toISOString(),
        updatedAt: article.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[admin/articles/[id] GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat artikel." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = patchArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const data: Prisma.ArticleUpdateInput = {};

    if (input.title !== undefined) data.title = input.title;
    if (input.slug !== undefined) {
      data.slug = await ensureUniqueSlugExcluding(input.slug, id);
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
          { error: err instanceof Error ? err.message : "Format faqJson tidak valid." },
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
      article: {
        ...updated,
        wordCount: countWords(updated.contentMarkdown),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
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

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
