import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { LeadForm } from "@/components/customer/LeadForm";
import { TrackedLink } from "@/components/customer/TrackedLink";
import {
  buildBreadcrumbJsonLd,
  buildLocalBusinessJsonLd,
  serializeJsonLd,
} from "@/components/customer/seo";
import {
  buildWhatsAppUrl,
  getBusinessConfig,
} from "@/components/customer/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak & Jadwalkan Survey Lokasi Gratis",
  description:
    "Hubungi Vens Jaya Computindo (VJC) di +62 851 7303 8819 untuk konsultasi gratis, penawaran harga, dan jadwal survey pemasangan CCTV & alarm di Jabodetabek.",
  alternates: {
    canonical: "/kontak",
  },
};

const SURVEY_BENEFITS = [
  "Pemetaan titik kamera optimal agar tidak ada blind spot di area vital.",
  "Rekomendasi tipe kamera indoor/outdoor, resolusi, dan fitur malam hari (ColorVu/IR).",
  "Estimasi panjang kabel, jalur pipa conduit, dan kapasitas harddisk sesuai durasi rekam.",
  "Penawaran harga (RAB) transparan tanpa kewajiban langsung pasang.",
];

export default async function KontakPage() {
  const config = await getBusinessConfig();

  const waUrl = buildWhatsAppUrl(
    config.whatsappDigits,
    "Halo Vens Jaya Computindo (VJC), saya ingin konsultasi dan menjadwalkan survey lokasi gratis untuk pemasangan CCTV/Alarm."
  );

  const localBusinessJsonLd = buildLocalBusinessJsonLd(config);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(config, [
    { name: "Beranda", path: "/" },
    { name: "Kontak & Survey Gratis", path: "/kontak" },
  ]);
  const contactPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Kontak & Survey Gratis — ${config.businessName}`,
    description:
      "Halaman konsultasi resmi dan penjadwalan survey lokasi gratis pemasangan CCTV & sistem keamanan di Jabodetabek.",
    url: `${config.siteUrl}/kontak`,
    inLanguage: "id-ID",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(contactPageJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(localBusinessJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />

      {/* PAGE HEADER */}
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
            <span className="text-sky-300">Kontak</span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-extrabold text-white sm:text-4xl">
              Konsultasi &amp; Jadwalkan Survey Lokasi Gratis
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Tim teknis {config.businessName} ({config.shortName}) siap
              membantu merancang sistem CCTV, alarm, dan access control yang
              tepat untuk rumah, ruko, kantor, atau gudang Anda di Jabodetabek.
            </p>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* LEFT CONTACT INFO */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  Kontak Langsung VJC
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Pilih saluran komunikasi tercepat untuk berbicara langsung
                  dengan konsultan keamanan kami.
                </p>

                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200/70">
                    <MessageCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
                        WhatsApp (Respon Tercepat)
                      </p>
                      <TrackedLink
                        eventType="whatsapp_click"
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-base font-extrabold text-[#0F172A] hover:text-[#10B981]"
                      >
                        {config.phoneDisplay}
                      </TrackedLink>
                      <TrackedLink
                        eventType="whatsapp_click"
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600"
                      >
                        Buka Chat WhatsApp &rarr;
                      </TrackedLink>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 p-4">
                    <Phone
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Telepon Langsung
                      </p>
                      <TrackedLink
                        eventType="phone_click"
                        href={config.phoneHref}
                        className="mt-0.5 block text-base font-bold text-[#0F172A] hover:text-[#1B0D8E]"
                      >
                        {config.phoneDisplay}
                      </TrackedLink>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 p-4">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Cakupan Survey Gratis
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                        {config.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 p-4">
                    <Clock
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Jam Operasional Teknisi
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                        Senin – Sabtu, 08.00 – 18.00 WIB
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Pemasangan hari Minggu / di luar jam kerja tersedia
                        sesuai perjanjian proyek.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1B0D8E] p-6 text-white sm:p-7">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-200 uppercase">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Apa yang Anda Dapatkan Saat Survey?</span>
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-indigo-50">
                  {SURVEY_BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* RIGHT LEAD FORM */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  Formulir Konsultasi &amp; Survey Gratis
                </h2>
                <p className="mt-1.5 mb-6 text-sm leading-relaxed text-slate-600">
                  Lengkapi data di bawah ini. Konsultan{" "}
                  <strong>{config.businessName}</strong> akan menghubungi Anda
                  untuk mengonfirmasi jadwal survey dan menyiapkan estimasi
                  paket terbaik.
                </p>

                <LeadForm
                  source="kontak_page"
                  whatsappDigits={config.whatsappDigits}
                  phoneDisplay={config.phoneDisplay}
                  turnstileSiteKey={config.turnstileSiteKey}
                  variant="full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
