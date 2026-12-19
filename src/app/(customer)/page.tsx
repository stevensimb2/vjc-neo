import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Camera,
  Check,
  ClipboardCheck,
  Clock,
  Headphones,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Smartphone,
  Store,
  Warehouse,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FaqAccordion } from "@/components/customer/FaqAccordion";
import { LeadForm } from "@/components/customer/LeadForm";
import { TrackedLink } from "@/components/customer/TrackedLink";
import {
  extractPlainExcerpt,
  estimateReadingMinutes,
} from "@/components/customer/markdown";
import {
  buildFaqPageJsonLd,
  buildLocalBusinessJsonLd,
  buildServicesJsonLd,
  serializeJsonLd,
} from "@/components/customer/seo";
import {
  buildWhatsAppUrl,
  formatIndonesianDate,
  getBusinessConfig,
} from "@/components/customer/site-config";
import {
  ADDITIONAL_SERVICES,
  HOME_FAQS,
  INSTALLATION_STEPS,
  JABODETABEK_AREAS,
  SECURITY_PACKAGES,
  VJC_ADVANTAGES,
} from "@/components/customer/site-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Jasa Pasang CCTV & Sistem Keamanan Jabodetabek | Vens Jaya Computindo (VJC)",
  description:
    "Vens Jaya Computindo (VJC) melayani jasa pasang CCTV, IP Camera, sistem alarm, dan access control untuk rumah, ruko, kantor, dan gudang di Jabodetabek. Survey gratis & garansi resmi. Hubungi +62 851 7303 8819.",
  alternates: {
    canonical: "/",
  },
};

function getPackageIcon(category: "Rumah" | "Kantor" | "Gudang" | "Ruko") {
  switch (category) {
    case "Rumah":
      return Home;
    case "Ruko":
      return Store;
    case "Kantor":
      return Building2;
    case "Gudang":
      return Warehouse;
  }
}

function getAdvantageIcon(id: string) {
  switch (id) {
    case "survey-gratis":
      return ClipboardCheck;
    case "instalasi-rapi":
      return Wrench;
    case "perangkat-original":
      return ShieldCheck;
    case "pantau-hp":
      return Smartphone;
    case "teknisi-berpengalaman":
      return Award;
    default:
      return Headphones;
  }
}

export default async function HomePage() {
  const config = await getBusinessConfig();

  let latestArticles: Array<{
    id: string;
    slug: string;
    title: string;
    metaDescription: string | null;
    category: string | null;
    targetArea: string | null;
    contentMarkdown: string;
    createdAt: Date;
  }> = [];

  try {
    latestArticles = await prisma.article.findMany({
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
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
  } catch {
    latestArticles = [];
  }

  const heroWaUrl = buildWhatsAppUrl(
    config.whatsappDigits,
    "Halo Vens Jaya Computindo (VJC), saya ingin konsultasi jasa pasang CCTV & jadwalkan survey lokasi gratis di Jabodetabek."
  );

  const localBusinessJsonLd = buildLocalBusinessJsonLd(config);
  const serviceJsonLd = buildServicesJsonLd(config);
  const faqJsonLd = buildFaqPageJsonLd(HOME_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(localBusinessJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(serviceJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(faqJsonLd),
        }}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0F172A] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(27,13,142,0.55),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.18),transparent_50%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200">
                <ShieldCheck className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                <span>
                  {config.businessName} ({config.shortName}) • Spesialis CCTV
                  Jabodetabek
                </span>
              </div>

              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                Jasa Pasang CCTV &amp; Sistem Keamanan Profesional untuk Rumah
                &amp; Bisnis
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Lindungi keluarga, ruko, kantor, hingga gudang Anda dengan
                instalasi kamera pengawas dan alarm yang rapi, jernih siang
                malam, serta dapat dipantau langsung dari smartphone 24 jam.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <TrackedLink
                  eventType="whatsapp_click"
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 sm:text-base"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Konsultasi WhatsApp ({config.phoneDisplay})</span>
                </TrackedLink>

                <Link
                  href="/kontak"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 sm:text-base"
                >
                  <span>Jadwalkan Survey Gratis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
                <div>
                  <p className="text-lg font-extrabold text-white sm:text-xl">
                    Gratis
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Survey Lokasi Jabodetabek
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-white sm:text-xl">
                    1 Hari
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Rata-rata Pasang Rumah/Ruko
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-white sm:text-xl">
                    24 Jam
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Pantau Live di Android &amp; iOS
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-white sm:text-xl">
                    Resmi
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Garansi Perangkat &amp; Jasa
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white p-6 text-[#0F172A] shadow-2xl sm:p-7">
                <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
                      Standar Pengerjaan VJC
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                      Siap Pasang Terima Beres
                    </h2>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B0D8E]/10 text-[#1B0D8E]">
                    <Camera className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-700">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Pemetaan bebas blind spot</strong> untuk gerbang,
                      parkir, kasir, hingga area gudang.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Kabel rapi dengan pipa conduit</strong>, aman dari
                      cuaca dan tidak merusak estetika bangunan.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Perangkat original bergaransi</strong> (Hikvision,
                      Dahua, HiLook, Ezviz) + HDD khusus surveillance.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Setting aplikasi HP &amp; training</strong> hingga
                      Anda lancar memantau dan memutar rekaman.
                    </span>
                  </li>
                </ul>

                <div className="mt-6 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
                  <p className="text-xs font-semibold text-slate-500">
                    Butuh estimasi cepat hari ini?
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <TrackedLink
                      eventType="phone_click"
                      href={config.phoneHref}
                      className="inline-flex items-center gap-2 text-base font-extrabold text-[#1B0D8E] hover:underline"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      {config.phoneDisplay}
                    </TrackedLink>
                    <a
                      href="#konsultasi"
                      className="text-xs font-bold text-[#0EA5E9] hover:text-[#1B0D8E]"
                    >
                      Isi Form Survey &rarr;
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PAKET CCTV & ALARM */}
      <section id="paket" className="scroll-mt-20 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
              Paket CCTV &amp; Alarm VJC
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Pilihan Paket untuk Rumah, Ruko, Kantor &amp; Gudang
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Seluruh paket sudah termasuk perangkat original, harddisk
              surveillance, jasa pemasangan rapi, dan konfigurasi pantau lewat
              HP. Jumlah titik dapat disesuaikan dengan kebutuhan lokasi Anda.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {SECURITY_PACKAGES.map((pkg) => {
              const Icon = getPackageIcon(pkg.category);
              const pkgWaUrl = buildWhatsAppUrl(
                config.whatsappDigits,
                pkg.whatsappMessage
              );

              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col rounded-2xl border bg-white p-6 transition ${
                    pkg.featured
                      ? "border-[#1B0D8E] shadow-lg ring-2 ring-[#1B0D8E]/10"
                      : "border-slate-200 shadow-xs hover:border-[#1B0D8E]/40 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B0D8E]/10 px-2.5 py-1 text-xs font-bold text-[#1B0D8E]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {pkg.category}
                    </span>
                    {pkg.badge && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          pkg.featured
                            ? "bg-[#1B0D8E] text-white"
                            : "bg-sky-50 text-[#0284C7]"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-[#0F172A]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pkg.tagline}
                  </p>

                  <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/70">
                    <p className="text-xl font-extrabold text-[#1B0D8E]">
                      {pkg.priceLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {pkg.cameraSpec}
                    </p>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 space-y-2 pt-2">
                    <TrackedLink
                      eventType="whatsapp_click"
                      href={pkgWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                        pkg.featured
                          ? "bg-[#10B981] text-white hover:bg-emerald-600"
                          : "bg-[#1B0D8E] text-white hover:bg-[#140a6d]"
                      }`}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Tanya Paket Ini</span>
                    </TrackedLink>
                    <Link
                      href="/kontak"
                      className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Minta RAB &amp; Survey Gratis
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Layanan Tambahan */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {ADDITIONAL_SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <h3 className="text-base font-bold text-[#0F172A]">
                  {svc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {svc.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KEUNGGULAN VJC */}
      <section id="keunggulan" className="scroll-mt-20 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
              Keunggulan Vens Jaya Computindo
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Mengapa Pemilik Rumah &amp; Bisnis Mempercayakan Keamanan pada VJC
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Pemasangan CCTV yang baik bukan sekadar menempel kamera, melainkan
              memastikan sudut pandang tepat, kabel aman, dan sistem tetap stabil
              untuk jangka panjang.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {VJC_ADVANTAGES.map((adv) => {
              const Icon = getAdvantageIcon(adv.id);
              return (
                <div
                  key={adv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#1B0D8E]/30 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B0D8E]/10 text-[#1B0D8E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0F172A]">
                    {adv.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {adv.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Alur Pemasangan */}
          <div className="mt-16 rounded-3xl bg-[#0F172A] p-7 text-white sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
                Proses Mudah &amp; Transparan
              </p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                4 Langkah Pemasangan CCTV di Vens Jaya Computindo
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {INSTALLATION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B0D8E] text-sm font-extrabold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AREA LAYANAN JABODETABEK */}
      <section
        id="area-layanan"
        className="scroll-mt-20 bg-slate-50 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
                Area Layanan Jabodetabek
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
                Tim Teknisi Siap Survey &amp; Pasang ke Lokasi Anda
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Melayani pemasangan baru, upgrade kamera, dan perawatan sistem
                keamanan di seluruh wilayah Jakarta, Bogor, Depok, Tangerang,
                Tangerang Selatan, dan Bekasi.
              </p>
            </div>
            <Link
              href="/kontak"
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#1B0D8E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#140a6d] lg:self-auto"
            >
              <span>Cek Jadwal Teknisi di Area Anda</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {JABODETABEK_AREAS.map((area) => (
              <div
                key={area.name}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A]">
                        {area.name}
                      </h3>
                      <p className="text-xs font-medium text-slate-500">
                        {area.region}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-[#0F172A]">
                    Cakupan:{" "}
                  </span>
                  {area.districts}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {area.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ARTIKEL TERBARU */}
      {latestArticles.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
                  Edukasi &amp; Panduan Keamanan
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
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
              {latestArticles.map((article) => (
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
      )}

      {/* FAQ SECTION */}
      <section id="faq" className="scroll-mt-20 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
              Pertanyaan Umum (FAQ)
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
              Informasi Seputar Pemasangan CCTV &amp; Alarm
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Jawaban ringkas untuk pertanyaan yang paling sering diajukan oleh
              pelanggan rumah tangga dan bisnis di Jabodetabek.
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion items={HOME_FAQS} defaultOpenFirst />
          </div>
        </div>
      </section>

      {/* INLINE LEAD CAPTURE SECTION */}
      <section id="konsultasi" className="scroll-mt-20 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
              <div className="space-y-4">
                <p className="text-xs font-bold tracking-wider text-[#1B0D8E] uppercase">
                  Konsultasi &amp; Survey Lokasi Gratis
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                  Dapatkan Rekomendasi Paket CCTV Sesuai Kebutuhan Anda
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  Isi formulir singkat di samping atau hubungi tim{" "}
                  <strong>{config.businessName}</strong> secara langsung. Kami
                  bantu hitung estimasi titik kamera, panjang kabel, hingga
                  jadwal pemasangan.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Telepon &amp; WhatsApp Resmi
                    </p>
                    <TrackedLink
                      eventType="phone_click"
                      href={config.phoneHref}
                      className="text-base font-extrabold text-[#0F172A] hover:text-[#1B0D8E]"
                    >
                      {config.phoneDisplay}
                    </TrackedLink>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Jam Operasional
                    </p>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      Senin – Sabtu, 08.00 – 18.00 WIB
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <TrackedLink
                    eventType="whatsapp_click"
                    href={heroWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Chat WhatsApp Sekarang</span>
                  </TrackedLink>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Formulir Permintaan Survey Gratis
              </h3>
              <p className="mt-1 mb-6 text-sm text-slate-500">
                Tim VJC akan menghubungi Anda kembali untuk konfirmasi jadwal
                survey dan estimasi biaya.
              </p>

              <LeadForm
                source="homepage_inline"
                whatsappDigits={config.whatsappDigits}
                phoneDisplay={config.phoneDisplay}
                variant="inline"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
