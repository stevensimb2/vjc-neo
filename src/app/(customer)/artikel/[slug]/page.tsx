import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ListTree,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FaqAccordion } from "@/components/customer/FaqAccordion";
import { MarkdownRenderer } from "@/components/customer/MarkdownRenderer";
import { TrackedLink } from "@/components/customer/TrackedLink";
import {
  estimateReadingMinutes,
  extractPlainExcerpt,
  extractTocFromMarkdown,
  parseArticleFaqs,
} from "@/components/customer/markdown";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  serializeJsonLd,
} from "@/components/customer/seo";
import {
  buildWhatsAppUrl,
  formatIndonesianDate,
  getBusinessConfig,
} from "@/components/customer/site-config";

export const dynamic = "force-dynamic";

interface ArticleDetailProps {
  params: Promise<{ slug: string }>;
}

async function getPublishedArticleBySlug(slug: string) {
  try {
    return await prisma.article.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: ArticleDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const description =
    article.metaDescription || extractPlainExcerpt(article.contentMarkdown, 160);
  const title = article.metaTitle || article.title;

  return {
    title,
    description,
    keywords: article.keywords || undefined,
    alternates: {
      canonical: `/artikel/${article.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "id_ID",
      publishedTime: article.createdAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      images: [
        {
          url: "/logo-vjc.png",
          width: 512,
          height: 512,
          alt: title,
        },
      ],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: ArticleDetailProps) {
  const { slug } = await params;
  const [config, article] = await Promise.all([
    getBusinessConfig(),
    getPublishedArticleBySlug(slug),
  ]);

  if (!article) {
    notFound();
  }

  const toc = extractTocFromMarkdown(article.contentMarkdown);
  const faqs = parseArticleFaqs(article.faqJson);
  const readingMinutes = estimateReadingMinutes(article.contentMarkdown);

  // Fetch related published articles (preferring same category/area)
  let relatedArticles: Array<{
    id: string;
    slug: string;
    title: string;
    metaDescription: string | null;
    category: string | null;
    contentMarkdown: string;
    createdAt: Date;
  }> = [];

  try {
    const candidates = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: article.id },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        metaDescription: true,
        category: true,
        targetArea: true,
        contentMarkdown: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    candidates.sort((a, b) => {
      const scoreA =
        (article.category && a.category === article.category ? 2 : 0) +
        (article.targetArea && a.targetArea === article.targetArea ? 1 : 0);
      const scoreB =
        (article.category && b.category === article.category ? 2 : 0) +
        (article.targetArea && b.targetArea === article.targetArea ? 1 : 0);
      return scoreB - scoreA;
    });

    relatedArticles = candidates.slice(0, 3);
  } catch {
    relatedArticles = [];
  }

  const articleWaUrl = buildWhatsAppUrl(
    config.whatsappDigits,
    `Halo Vens Jaya Computindo (VJC), saya baru membaca artikel "${article.title}" dan ingin konsultasi pemasangan CCTV.`
  );

  const articleJsonLd = buildArticleJsonLd(config, article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(config, [
    { name: "Beranda", path: "/" },
    { name: "Artikel", path: "/artikel" },
    { name: article.title, path: `/artikel/${article.slug}` },
  ]);
  const faqJsonLd = faqs.length > 0 ? buildFaqPageJsonLd(faqs) : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(articleJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(faqJsonLd),
          }}
        />
      )}

      {/* ARTICLE HEADER */}
      <section className="border-b border-slate-200 bg-[#0F172A] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400"
          >
            <Link href="/" className="transition hover:text-white">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/artikel" className="transition hover:text-white">
              Artikel
            </Link>
            <span>/</span>
            <span className="line-clamp-1 text-sky-300">{article.title}</span>
          </nav>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              {article.category && (
                <span className="rounded-full bg-[#1B0D8E] px-3 py-1 text-white">
                  {article.category}
                </span>
              )}
              {article.targetArea && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sky-200">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {article.targetArea}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
              {article.title}
            </h1>

            {article.metaDescription && (
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                {article.metaDescription}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 sm:text-sm">
              <span className="font-semibold text-slate-200">
                Tim Teknis {config.businessName} ({config.shortName})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                Diperbarui {formatIndonesianDate(article.updatedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                {readingMinutes} menit baca
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ARTICLE BODY + TOC SIDEBAR */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* MAIN CONTENT */}
            <article className="lg:col-span-8">
              {/* Mobile Table of Contents */}
              {toc.length > 0 && (
                <details className="mb-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:hidden">
                  <summary className="flex cursor-pointer items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                    <ListTree
                      className="h-4 w-4 text-[#1B0D8E]"
                      aria-hidden="true"
                    />
                    Daftar Isi Artikel ({toc.length} bagian)
                  </summary>
                  <nav aria-label="Daftar Isi" className="mt-3">
                    <ul className="space-y-2 text-sm">
                      {toc.map((heading) => (
                        <li
                          key={heading.id}
                          className={heading.level === 3 ? "pl-4" : ""}
                        >
                          <a
                            href={`#${heading.id}`}
                            className="text-slate-700 transition hover:text-[#1B0D8E]"
                          >
                            {heading.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </details>
              )}

              <MarkdownRenderer content={article.contentMarkdown} />

              {/* Article FAQ Accordion */}
              {faqs.length > 0 && (
                <section className="mt-14 border-t border-slate-200 pt-10">
                  <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-[#0F172A]">
                    Pertanyaan Umum Seputar Topik Ini
                  </h2>
                  <FaqAccordion items={faqs} defaultOpenFirst />
                </section>
              )}

              {/* Inline Conversion Box */}
              <div className="mt-12 rounded-2xl border border-[#1B0D8E]/20 bg-slate-50 p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B0D8E] text-white">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0F172A] sm:text-xl">
                      Siap Pasang CCTV Bersama {config.businessName}?
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Dapatkan survey lokasi gratis di Jabodetabek, penawaran
                      transparan, perangkat original bergaransi resmi, dan
                      instalasi rapi dari teknisi berpengalaman.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <TrackedLink
                    eventType="whatsapp_click"
                    href={articleWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Konsultasi WhatsApp ({config.phoneDisplay})</span>
                  </TrackedLink>
                  <Link
                    href="/kontak"
                    className="inline-flex items-center justify-center rounded-xl bg-[#1B0D8E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#140a6d]"
                  >
                    Jadwalkan Survey Gratis
                  </Link>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href="/artikel"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Kembali ke Daftar Artikel</span>
                </Link>
              </div>
            </article>

            {/* STICKY SIDEBAR */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {toc.length > 0 && (
                  <div className="hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:block">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                      <ListTree
                        className="h-4 w-4 text-[#1B0D8E]"
                        aria-hidden="true"
                      />
                      <span>Daftar Isi</span>
                    </div>
                    <nav aria-label="Daftar Isi Artikel" className="mt-4">
                      <ul className="space-y-2.5 border-l-2 border-slate-200 pl-3.5 text-sm">
                        {toc.map((heading) => (
                          <li
                            key={heading.id}
                            className={heading.level === 3 ? "pl-3 text-xs" : ""}
                          >
                            <a
                              href={`#${heading.id}`}
                              className="block leading-snug text-slate-600 transition hover:font-semibold hover:text-[#1B0D8E]"
                            >
                              {heading.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                )}

                <div className="rounded-2xl bg-[#0F172A] p-6 text-white">
                  <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
                    Konsultasi Gratis
                  </p>
                  <h2 className="mt-1.5 text-lg font-extrabold">
                    Tanya Estimasi Pasang CCTV
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Butuh rekomendasi jumlah kamera untuk rumah, ruko, kantor,
                    atau gudang? Hubungi tim {config.shortName} langsung.
                  </p>

                  <div className="mt-5 space-y-2.5">
                    <TrackedLink
                      eventType="whatsapp_click"
                      href={articleWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat WhatsApp</span>
                    </TrackedLink>
                    <TrackedLink
                      eventType="phone_click"
                      href={config.phoneHref}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      <Phone className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                      <span>{config.phoneDisplay}</span>
                    </TrackedLink>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* RELATED ARTICLES */}
      {relatedArticles.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-[#0F172A]">
                Artikel Terkait Lainnya
              </h2>
              <Link
                href="/artikel"
                className="text-sm font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
              >
                Semua Artikel &rarr;
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedArticles.map((rel) => (
                <article
                  key={rel.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#1B0D8E]/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {rel.category && (
                      <span className="rounded-md bg-[#1B0D8E]/10 px-2.5 py-0.5 text-[#1B0D8E]">
                        {rel.category}
                      </span>
                    )}
                    <span className="text-slate-500">
                      {formatIndonesianDate(rel.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base leading-snug font-bold text-[#0F172A]">
                    <Link
                      href={`/artikel/${rel.slug}`}
                      className="transition hover:text-[#1B0D8E]"
                    >
                      {rel.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {rel.metaDescription ||
                      extractPlainExcerpt(rel.contentMarkdown, 125)}
                  </p>
                  <Link
                    href={`/artikel/${rel.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
                  >
                    <span>Baca Artikel</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
