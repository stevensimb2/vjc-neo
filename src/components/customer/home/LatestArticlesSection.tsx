import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  estimateReadingMinutes,
  extractPlainExcerpt,
} from "@/components/customer/markdown";
import { formatIndonesianDate } from "@/components/customer/site-config";

export interface LatestArticleCardItem {
  id: string;
  slug: string;
  title: string;
  metaDescription: string | null;
  category: string | null;
  targetArea: string | null;
  contentMarkdown: string;
  createdAt: Date;
}

interface LatestArticlesSectionProps {
  articles: LatestArticleCardItem[];
}

export function LatestArticlesSection({
  articles,
}: LatestArticlesSectionProps) {
  if (articles.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold text-[#1B0D8E]">
              Edukasi &amp; Panduan Keamanan
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Artikel Terbaru dari Tim Teknis VJC
            </h2>
          </div>
          <Link
            href="/artikel"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
          >
            <span>Lihat Semua Artikel</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#1B0D8E]/40 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                {article.category && (
                  <span className="rounded-md bg-[#1B0D8E]/10 px-2.5 py-0.5 text-[#1B0D8E]">
                    {article.category}
                  </span>
                )}
                <span className="text-slate-500">
                  {formatIndonesianDate(article.createdAt)} •{" "}
                  {estimateReadingMinutes(article.contentMarkdown)} mnt baca
                </span>
              </div>

              <h3 className="mt-3 text-lg leading-snug font-bold text-[#0F172A]">
                <Link
                  href={`/artikel/${article.slug}`}
                  className="transition hover:text-[#1B0D8E]"
                >
                  {article.title}
                </Link>
              </h3>

              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {article.metaDescription ||
                  extractPlainExcerpt(article.contentMarkdown, 140)}
              </p>

              <Link
                href={`/artikel/${article.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
              >
                <span>Baca Panduan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
