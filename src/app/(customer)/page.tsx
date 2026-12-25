import type { Metadata } from "next";
import { Clock, MessageCircle, Phone } from "lucide-react";
import { FaqAccordion } from "@/components/customer/FaqAccordion";
import { LeadForm } from "@/components/customer/LeadForm";
import { TrackedLink } from "@/components/customer/TrackedLink";
import { AdvantagesProcessSection } from "@/components/customer/home/AdvantagesProcessSection";
import { HeroCoverageSection } from "@/components/customer/home/HeroCoverageSection";
import {
  LatestArticlesSection,
  type LatestArticleCardItem,
} from "@/components/customer/home/LatestArticlesSection";
import { PackagesSection } from "@/components/customer/home/PackagesSection";
import { ServiceAreasSection } from "@/components/customer/home/ServiceAreasSection";
import {
  buildFaqPageJsonLd,
  buildLocalBusinessJsonLd,
  buildServicesJsonLd,
  serializeJsonLd,
} from "@/components/customer/seo";
import {
  buildWhatsAppUrl,
  getBusinessConfig,
} from "@/components/customer/site-config";
import { HOME_FAQS } from "@/components/customer/site-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute:
      "Jasa Pasang CCTV & Sistem Keamanan Jabodetabek | Vens Jaya Computindo (VJC)",
  },
  description:
    "Vens Jaya Computindo (VJC) melayani jasa pasang CCTV, IP Camera, sistem alarm, dan access control untuk rumah, ruko, kantor, dan gudang di Jabodetabek. Survey gratis & garansi resmi. Hubungi +62 851 7303 8819.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const config = await getBusinessConfig();

  let latestArticles: LatestArticleCardItem[] = [];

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

      <HeroCoverageSection config={config} heroWaUrl={heroWaUrl} />
      <PackagesSection whatsappDigits={config.whatsappDigits} />
      <AdvantagesProcessSection />
      <ServiceAreasSection />
      <LatestArticlesSection articles={latestArticles} />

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
                turnstileSiteKey={config.turnstileSiteKey}
                variant="inline"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
