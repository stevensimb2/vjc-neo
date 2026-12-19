import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Search,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TrackedLink } from "@/components/customer/TrackedLink";
import {
  estimateReadingMinutes,
  extractPlainExcerpt,
} from "@/components/customer/markdown";
import {
  buildBreadcrumbJsonLd,
  serializeJsonLd,
} from "@/components/customer/seo";
import {
  buildWhatsAppUrl,
  formatIndonesianDate,
  getBusinessConfig,
} from "@/components/customer/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artikel & Panduan CCTV, Alarm & Sistem Keamanan",
  description:
    "Kumpulan artikel, tips memilih kamera CCTV, estimasi harga pemasangan, dan panduan sistem keamanan rumah serta bisnis dari Vens Jaya Computindo (VJC).",
  alternates: {
    canonical: "/artikel",
  },
};

interface ArtikelIndexProps {
  searchParams: Promise<{
    kategori?: string;
    q?: string;
  }>;
}

export default async function ArtikelIndexPage({
  searchParams,
}: ArtikelIndexProps) {
  const [config, params] = await Promise.all([
    getBusinessConfig(),
    searchParams,
  ]);

  const activeCategory = params.kategori?.trim() || "";
  const searchQuery = params.q?.trim() || "";

  let allPublished: Array<{
    id: string;
    slug: string;
    title: string;
    metaDescription: string | null;
    category: string | null;
    targetArea: string | null;
    contentMarkdown: string;
    createdAt: Date;
    updatedAt: Date;
  }> = [];

  try {
    allPublished = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        metaDescription: true,
        category: true,
        targetArea: true,
        contentMarkdown: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    allPublished = [];
  }

  const categories = Array.from(
    new Set(
      allPublished
        .map((a) => a.category?.trim())
        .filter((val): val is string => Boolean(val))
    )
  ).sort((a, b) => a.localeCompare(b, "id"));

  const filteredArticles = allPublished.filter((article) => {
    const matchCategory = activeCategory
      ? article.category?.toLowerCase() === activeCategory.toLowerCase()
      : true;
    const matchQuery = searchQuery
      ? `${article.title} ${article.metaDescription || ""} ${article.category || ""} ${article.targetArea || ""}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true;
    return matchCategory && matchQuery;
  });

  const waUrl = buildWhatsAppUrl(
    config.whatsappDigits,
    "Halo Vens Jaya Computindo (VJC), saya baru membaca artikel di website dan ingin konsultasi pemasangan CCTV."
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(config, [
    { name: "Beranda", path: "/" },
    { name: "Artikel", path: "/artikel" },
  ]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Artikel & Panduan Sistem Keamanan — ${config.businessName}`,
    description:
      "Panduan pemasangan CCTV, perbandingan tipe kamera, dan tips keamanan untuk rumah, ruko, kantor, dan gudang.",
    url: `${config.siteUrl}/artikel`,
    inLanguage: "id-ID",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(collectionJsonLd),
        }}
      />

      {/* HEADER */}
      <section className="vjc-grid-dark bg-[#0F172A] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-400"
          >
            <Link href="/" className="transition hover:text-white">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-sky-300">Artikel</span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-extrabold text-white sm:text-4xl">
              Artikel &amp; Panduan Sistem Keamanan CCTV
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Tips praktis memilih kamera pengawas, estimasi biaya instalasi,
              dan panduan perawatan sistem keamanan dari tim teknisi{" "}
              {config.businessName} ({config.shortName}).
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <form
              action="/artikel"
              method="GET"
              className="flex w-full max-w-md items-center gap-2"
            >
              {activeCategory && (
                <input type="hidden" name="kategori" value={activeCategory} />
              )}
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Cari panduan CCTV, harga, atau area..."
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#1B0D8E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-800"
              >
                Cari
              </button>
            </form>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={
                    searchQuery
                      ? `/artikel?q=${encodeURIComponent(searchQuery)}`
                      : "/artikel"
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    !activeCategory
                      ? "bg-[#0EA5E9] text-white"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  Semua ({allPublished.length})
                </Link>
                {categories.map((cat) => {
                  const isActive =
                    activeCategory.toLowerCase() === cat.toLowerCase();
                  const href = searchQuery
                    ? `/artikel?kategori=${encodeURIComponent(cat)}&q=${encodeURIComponent(searchQuery)}`
                    : `/artikel?kategori=${encodeURIComponent(cat)}`;
                  return (
                    <Link
                      key={cat}
                      href={href}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#0EA5E9] text-white"
                          : "bg-white/10 text-slate-200 hover:bg-white/20"
                      }`}
                    >
                      {cat}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ARTICLE LIST */}
      <section className="bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredArticles.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B0D8E]/10 text-[#1B0D8E]">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                {allPublished.length === 0
                  ? "Panduan Keamanan Sedang Disiapkan"
                  : "Artikel Tidak Ditemukan"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {allPublished.length === 0
                  ? "Tim teknis Vens Jaya Computindo segera menerbitkan artikel panduan terbaru. Sambil menunggu, Anda dapat langsung berkonsultasi gratis dengan tim kami."
                  : "Tidak ada artikel yang cocok dengan kata kunci atau kategori tersebut. Coba ubah filter pencarian Anda."}
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                {(activeCategory || searchQuery) && (
                  <Link
                    href="/artikel"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-slate-50"
                  >
                    Reset Pencarian
                  </Link>
                )}
                <TrackedLink
                  eventType="whatsapp_click"
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Konsultasi via WhatsApp</span>
                </TrackedLink>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#1B0D8E]/40 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {article.category && (
                      <span className="rounded-md bg-[#1B0D8E]/10 px-2.5 py-0.5 text-[#1B0D8E]">
                        {article.category}
                      </span>
                    )}
                    {article.targetArea && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2.5 py-0.5 text-[#0284C7]">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {article.targetArea}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-lg leading-snug font-extrabold text-[#0F172A]">
                    <Link
                      href={`/artikel/${article.slug}`}
                      className="transition hover:text-[#1B0D8E]"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {article.metaDescription ||
                      extractPlainExcerpt(article.contentMarkdown)}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatIndonesianDate(article.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {estimateReadingMinutes(article.contentMarkdown)} mnt
                      </span>
                    </div>

                    <Link
                      href={`/artikel/${article.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-[#1B0D8E] hover:text-[#0EA5E9]"
                    >
                      <span>Baca</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Bottom Consultation CTA */}
          <div className="mt-14 rounded-3xl bg-[#1B0D8E] p-8 text-white sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-extrabold">
                  Butuh Rekomendasi Kamera CCTV yang Tepat untuk Properti Anda?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-indigo-100 sm:text-base">
                  Konsultasikan jumlah titik, kebutuhan rekaman malam hari, dan
                  estimasi anggaran langsung bersama tim teknisi{" "}
                  {config.businessName}. Survey lokasi Jabodetabek gratis.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <TrackedLink
                  eventType="whatsapp_click"
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp {config.phoneDisplay}</span>
                </TrackedLink>
                <Link
                  href="/kontak"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1B0D8E] transition hover:bg-slate-100"
                >
                  <span>Form Survey Gratis</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
