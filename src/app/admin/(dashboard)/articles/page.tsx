import { ArticleStatus } from "@prisma/client";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { countWords } from "@/lib/ai-writer";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ArticlesManager from "@/components/admin/ArticlesManager";
import type { AdminArticleItem } from "@/components/admin/ArticlePreviewModal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Article Generator & CMS",
};

export default async function AdminArticlesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let articles: AdminArticleItem[] = [];
  const counts = { total: 0, published: 0, draft: 0 };
  let dbWarning: string | null = null;

  try {
    const [rows, statusGroups] = await Promise.all([
      prisma.article.findMany({
        orderBy: { updatedAt: "desc" },
        take: 250,
      }),
      prisma.article.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    for (const group of statusGroups) {
      const c = group._count._all;
      counts.total += c;
      if (group.status === ArticleStatus.PUBLISHED) counts.published = c;
      if (group.status === ArticleStatus.DRAFT) counts.draft = c;
    }

    articles = rows.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      keywords: article.keywords,
      category: article.category,
      contentMarkdown: article.contentMarkdown,
      faqJson: article.faqJson,
      status: article.status,
      targetArea: article.targetArea,
      wordCount: countWords(article.contentMarkdown),
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("[admin/articles] Failed to load articles:", error);
    dbWarning =
      "Tidak dapat memuat daftar artikel dari database saat ini. Periksa koneksi PostgreSQL.";
  }

  return (
    <div className="space-y-4">
      {dbWarning && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {dbWarning}
        </div>
      )}
      <ArticlesManager initialArticles={articles} initialCounts={counts} />
    </div>
  );
}
