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

const createArticleSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(250),
  slug: z.string().trim().max(150).optional(),
  metaTitle: z.string().trim().max(160).nullable().optional(),
  metaDescription: z.string().trim().max(350).nullable().optional(),
  keywords: z.string().trim().max(500).nullable().optional(),
  category: z.string().trim().max(100).nullable().optional(),
  targetArea: z.string().trim().max(120).nullable().optional(),
  contentMarkdown: z
    .string()
    .trim()
    .min(20, "Konten artikel minimal 20 karakter.")
    .max(200_000, "Konten artikel terlalu panjang."),
  faqJson: z.string().max(50_000).nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

export const GET = withAdminGuard(async (request: NextRequest) => {
  const statusParam = request.nextUrl.searchParams.get("status")?.trim().toUpperCase();
  const q = (request.nextUrl.searchParams.get("q")?.trim() || "").slice(0, 200);

  const where: Prisma.ArticleWhereInput = {};
  if (statusParam === "DRAFT" || statusParam === "PUBLISHED") {
    where.status = statusParam as ArticleStatus;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
      { targetArea: { contains: q, mode: "insensitive" } },
      { keywords: { contains: q, mode: "insensitive" } },
    ];
  }

  try {
    const [rows, statusGroups] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        take: 250,
      }),
      prisma.article.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    const counts = { total: 0, published: 0, draft: 0 };
    for (const group of statusGroups) {
      const c = group._count._all;
      counts.total += c;
      if (group.status === ArticleStatus.PUBLISHED) counts.published = c;
      if (group.status === ArticleStatus.DRAFT) counts.draft = c;
    }

    return NextResponse.json({
      articles: rows.map(serializeArticle),
      counts,
    });
  } catch (error) {
    console.error("[admin/articles GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar artikel." },
      { status: 500 }
    );
  }
});

export const POST = withAdminGuard(async (request: NextRequest) => {
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = createArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data artikel tidak valid." },
        { status: 400 }
      );
    }

    let faqJson: string | null = null;
    try {
      faqJson = validateFaqJsonString(parsed.data.faqJson);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Format faqJson tidak valid." },
        { status: 400 }
      );
    }

    const uniqueSlug = await ensureUniqueSlug(
      parsed.data.slug || parsed.data.title
    );

    const created = await prisma.article.create({
      data: {
        title: parsed.data.title,
        slug: uniqueSlug,
        metaTitle: parsed.data.metaTitle || null,
        metaDescription: parsed.data.metaDescription || null,
        keywords: parsed.data.keywords || null,
        category: parsed.data.category || null,
        targetArea: parsed.data.targetArea || null,
        contentMarkdown: parsed.data.contentMarkdown,
        faqJson,
        status:
          parsed.data.status === "PUBLISHED"
            ? ArticleStatus.PUBLISHED
            : ArticleStatus.DRAFT,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        article: serializeArticle(created),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[admin/articles POST] Error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan artikel baru." },
      { status: 500 }
    );
  }
});
