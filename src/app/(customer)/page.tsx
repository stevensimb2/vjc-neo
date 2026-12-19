import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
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
import { SERVICE_AREAS } from "@/data/service-areas";
import {
  ADDITIONAL_SERVICES,
  HOME_FAQS,
  INSTALLATION_STEPS,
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
          className="vjc-grid-dark pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,black_70%,transparent)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 border-l-2 border-[#0EA5E9] pl-3 text-sm font-semibold text-sky-200">
                {config.businessName} ({config.shortName}) — spesialis CCTV
                Jabodetabek
              </p>

              <h1 className="font-display mt-5 text-4xl leading-[1.04] font-extrabold text-white sm:text-5xl lg:text-[3.6rem]">
                Jasa Pasang CCTV &amp; Sistem Keamanan Profesional untuk Rumah
                &amp; Bisnis
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Lindungi keluarga, ruko, kantor, hingga gudang Anda dengan
                instalasi kamera pengawas dan alarm yang rapi, jernih siang
                malam, serta dapat dipantau langsung dari smartphone 24 jam.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <TrackedLink
                  eventType="whatsapp_click"
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-md bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#04231a] transition hover:bg-[#34d399] sm:text-base"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Konsultasi WhatsApp ({config.phoneDisplay})</span>
                </TrackedLink>

                <Link
                  href="/kontak"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/10 sm:text-base"
                >
                  <span>Jadwalkan Survey Gratis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-4 text-sm text-slate-400">
                Atau telepon langsung:{" "}
                <TrackedLink
                  eventType="phone_click"
                  href={config.phoneHref}
                  className="font-bold text-white underline decoration-[#0EA5E9] underline-offset-4 hover:text-sky-200"
                >
                  {config.phoneDisplay}
                </TrackedLink>
              </p>

              <dl className="mt-10 grid grid-cols-2 border-t border-white/15 sm:grid-cols-4">
                {[
                  ["Gratis", "Survey lokasi Jabodetabek"],
                  ["1 hari", "Rata-rata pasang rumah/ruko"],
                  ["24 jam", "Pantau live di Android & iOS"],
                  ["Resmi", "Garansi perangkat & jasa"],
                ].map(([value, label]) => (
                  <div
                    key={value}
                    className="border-b border-white/10 py-4 pr-4 sm:border-r sm:border-b-0 sm:px-4 sm:first:pl-0 sm:last:border-r-0"
                  >
                    <dt className="font-display text-2xl font-extrabold text-white">
                      {value}
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-slate-400">
                      {label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Coverage plan: the signature visual */}
            <div className="lg:col-span-5">
              <figure className="vjc-frame border border-white/20 bg-[#0b1224]/80 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span>Denah titik kamera — contoh ruko</span>
                  <span className="inline-flex items-center gap-1.5 text-sky-300">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#10B981]"
                    />
                    Tanpa blind spot
                  </span>
                </div>

                <svg
                  viewBox="0 0 480 350"
                  role="img"
                  aria-label="Denah contoh ruko dengan empat kamera CCTV yang menutup gerbang, halaman parkir, area kasir, dan gudang"
                  className="h-auto w-full"
                >
                  {/* lot + building */}
                  <path
                    d="M40 40 H440 V320 H270 M170 320 H40 V40"
                    fill="none"
                    stroke="rgba(226,232,240,0.55)"
                    strokeWidth="2"
                  />
                  <rect
                    x="40"
                    y="40"
                    width="400"
                    height="165"
                    fill="rgba(27,13,142,0.22)"
                    stroke="rgba(226,232,240,0.55)"
                    strokeWidth="2"
                  />
                  <path
                    d="M240 40 V205 M40 120 H240"
                    stroke="rgba(226,232,240,0.3)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M170 320 H270"
                    stroke="#0EA5E9"
                    strokeWidth="2"
                    strokeDasharray="2 5"
                  />

                  {/* field-of-view cones */}
                  <path
                    className="vjc-fov vjc-fov-1"
                    d="M232 213 L168 320 H300 Z"
                    fill="rgba(14,165,233,0.26)"
                  />
                  <path
                    className="vjc-fov vjc-fov-2"
                    d="M56 306 L250 232 V318 Z"
                    fill="rgba(14,165,233,0.2)"
                  />
                  <path
                    className="vjc-fov vjc-fov-3"
                    d="M52 52 L232 66 V190 Z"
                    fill="rgba(14,165,233,0.26)"
                  />
                  <path
                    className="vjc-fov vjc-fov-4"
                    d="M428 52 L252 66 V190 Z"
                    fill="rgba(14,165,233,0.2)"
                  />

                  {/* room + zone labels */}
                  <g
                    fill="rgba(203,213,225,0.85)"
                    fontSize="11"
                    fontWeight="600"
                  >
                    <text x="110" y="168">Kasir</text>
                    <text x="320" y="168">Gudang</text>
                    <text x="318" y="282">Halaman &amp; parkir</text>
                    <text x="184" y="340">Gerbang</text>
                  </g>

                  {/* cameras */}
                  {[
                    { n: 1, x: 232, y: 213 },
                    { n: 2, x: 56, y: 306 },
                    { n: 3, x: 52, y: 52 },
                    { n: 4, x: 428, y: 52 },
                  ].map((cam) => (
                    <g key={cam.n}>
                      <circle
                        cx={cam.x}
                        cy={cam.y}
                        r="11"
                        fill="#0F172A"
                        stroke="#0EA5E9"
                        strokeWidth="2"
                      />
                      <text
                        x={cam.x}
                        y={cam.y + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        {cam.n}
                      </text>
                    </g>
                  ))}
                </svg>

                <figcaption className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
                  <span>
                    <b className="text-sky-300">1</b> Pintu &amp; teras depan
                  </span>
                  <span>
                    <b className="text-sky-300">2</b> Pagar &amp; garasi
                  </span>
                  <span>
                    <b className="text-sky-300">3</b> Area kasir
                  </span>
                  <span>
                    <b className="text-sky-300">4</b> Gudang &amp; stok
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* STANDAR PENGERJAAN */}
      <section
        aria-labelledby="standar-pengerjaan"
        className="border-b border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="standar-pengerjaan" className="sr-only">
            Standar pengerjaan VJC
          </h2>
          <ul className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {[
              [
                "Pemetaan bebas blind spot",
                "Gerbang, parkir, kasir, hingga area gudang.",
              ],
              [
                "Kabel rapi dalam conduit",
                "Aman dari cuaca dan tidak merusak tampilan bangunan.",
              ],
              [
                "Perangkat original bergaransi",
                "Hikvision, Dahua, HiLook, Ezviz + HDD surveillance.",
              ],
              [
                "Setting aplikasi HP & training",
                "Sampai Anda lancar memantau dan memutar rekaman.",
              ],
            ].map(([title, desc]) => (
              <li key={title} className="flex gap-3 py-5 sm:px-5 lg:first:pl-0">
                <Check
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{title}</p>
                  <p className="mt-0.5 text-sm leading-snug text-slate-600">
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>


      {/* PAKET CCTV & ALARM */}
      <section id="paket" className="vjc-grid-light scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-bold text-[#1B0D8E]">
              Paket CCTV &amp; Alarm VJC
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold text-[#0F172A] sm:text-5xl">
              Pilihan Paket untuk Rumah, Ruko, Kantor &amp; Gudang
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Seluruh paket sudah termasuk perangkat original, harddisk
              surveillance, jasa pemasangan rapi, dan konfigurasi pantau lewat
              HP. Jumlah titik dapat disesuaikan dengan kebutuhan lokasi Anda.
            </p>
          </div>

          {/* Perbandingan cepat (desktop) */}
          <div className="mt-10 hidden overflow-hidden border border-[#0F172A] bg-white lg:block">
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <caption className="bg-[#0F172A] px-5 py-3 text-left text-sm font-bold text-white">
                Perbandingan cepat paket CCTV VJC
              </caption>
              <thead>
                <tr className="border-b border-slate-300">
                  <th scope="col" className="w-32 px-5 py-3 text-xs font-semibold text-slate-500">
                    Paket
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <th
                      key={pkg.id}
                      scope="col"
                      className={`px-5 py-3 align-top font-display text-base font-extrabold text-[#0F172A] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.name}
                      {pkg.badge && (
                        <span className="mt-1 block text-xs font-bold text-[#1B0D8E]">
                          {pkg.badge}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <th scope="row" className="px-5 py-4 text-xs font-semibold text-slate-500">
                    Cocok untuk
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 font-semibold text-[#0F172A] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 text-xs font-semibold text-slate-500">
                    Harga
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`font-display px-5 py-4 text-lg font-extrabold text-[#1B0D8E] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.priceLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 text-xs font-semibold text-slate-500">
                    Kamera
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 text-slate-700 ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.cameraSpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="px-5 py-4 text-xs font-semibold text-slate-500">
                    Sudah termasuk
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 leading-snug text-slate-700 ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.highlightSummary}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {SECURITY_PACKAGES.map((pkg) => {
              const Icon = getPackageIcon(pkg.category);
              const pkgWaUrl = buildWhatsAppUrl(
                config.whatsappDigits,
                pkg.whatsappMessage
              );

              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col border bg-white p-6 ${
                    pkg.featured
                      ? "border-[#1B0D8E] border-t-[6px]"
                      : "border-slate-300 border-t-[6px] border-t-[#0F172A]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B0D8E]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {pkg.category}
                    </span>
                    {pkg.badge && (
                      <span
                        className={`px-2 py-0.5 text-xs font-bold ${
                          pkg.featured
                            ? "bg-[#1B0D8E] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-4 text-xl leading-tight font-extrabold text-[#0F172A]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pkg.tagline}
                  </p>

                  <div className="mt-5 border-y border-slate-200 py-4">
                    <p className="font-display text-2xl font-extrabold text-[#1B0D8E]">
                      {pkg.priceLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {pkg.cameraSpec}
                    </p>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 text-sm leading-relaxed text-slate-700">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#1B0D8E]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 space-y-2">
                    <TrackedLink
                      eventType="whatsapp_click"
                      href={pkgWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition ${
                        pkg.featured
                          ? "bg-[#10B981] text-[#04231a] hover:bg-[#34d399]"
                          : "bg-[#1B0D8E] text-white hover:bg-[#140a6d]"
                      }`}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Tanya Paket Ini</span>
                    </TrackedLink>
                    <Link
                      href="/kontak"
                      className="inline-flex w-full items-center justify-center rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                    >
                      Minta RAB &amp; Survey Gratis
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Layanan Tambahan */}
          <div className="mt-10 grid grid-cols-1 border border-slate-300 bg-white md:grid-cols-3 md:divide-x md:divide-slate-300">
            {ADDITIONAL_SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="border-b border-slate-300 p-5 last:border-b-0 md:border-b-0"
              >
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">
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
            <p className="text-sm font-bold text-[#1B0D8E]">
              Keunggulan Vens Jaya Computindo
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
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
              <p className="text-sm font-bold text-[#0EA5E9]">
                Proses Mudah &amp; Transparan
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-3xl">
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
        className="scroll-mt-20 bg-[#0F172A] py-16 text-white sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="text-sm font-bold text-[#0EA5E9]">
                  Area Layanan Jabodetabek
                </p>
                <h2 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                  Tim Teknisi Siap Survey &amp; Pasang ke Lokasi Anda
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Melayani pemasangan baru, upgrade kamera, dan perawatan
                  sistem keamanan di seluruh wilayah Jakarta, Bogor, Depok,
                  Tangerang, Tangerang Selatan, dan Bekasi.
                </p>
                <Link
                  href="/kontak"
                  className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-sky-100"
                >
                  <span>Cek Jadwal Teknisi di Area Anda</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <ul className="border-t border-white/20 lg:col-span-8">
              {SERVICE_AREAS.map((area) => (
                <li
                  key={area.slug}
                  className="grid grid-cols-1 gap-2 border-b border-white/15 py-5 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-4">
                    <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-white">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[#0EA5E9]"
                        aria-hidden="true"
                      />
                      {area.name}
                    </h3>
                    <p className="mt-0.5 pl-6 text-xs font-medium text-slate-400">
                      {area.province}
                    </p>
                  </div>
                  <div className="sm:col-span-8">
                    <p className="text-sm leading-relaxed text-slate-200">
                      <span className="font-semibold text-white">
                        Cakupan:{" "}
                      </span>
                      {area.kecamatan.join(", ")}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {area.description}
                    </p>
                    {area.highlights.length > 0 && (
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-sky-300">
                        {area.highlights.map((highlight) => (
                          <span key={highlight}>{highlight}</span>
                        ))}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ARTIKEL TERBARU */}
      {latestArticles.length > 0 && (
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
            <p className="text-sm font-bold text-[#1B0D8E]">
              Pertanyaan Umum (FAQ)
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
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
                <p className="text-sm font-bold text-[#1B0D8E]">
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
