import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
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
import { parseArticleFaqs } from "@/components/customer/markdown";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getBusinessConfig();

  let articles: Array<{
    slug: string;
    title: string;
    metaDescription: string | null;
    category: string | null;
    targetArea: string | null;
    keywords: string | null;
    contentMarkdown: string;
    faqJson: string | null;
    createdAt: Date;
    updatedAt: Date;
  }> = [];

  try {
    articles = await prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        title: true,
        metaDescription: true,
        category: true,
        targetArea: true,
        keywords: true,
        contentMarkdown: true,
        faqJson: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch {
    articles = [];
  }

  const lines: string[] = [
    `# ${config.businessName} (${config.shortName}) — Dokumentasi Lengkap Layanan & Artikel`,
    "",
    `> Dokumen ini memuat ringkasan lengkap layanan pemasangan CCTV, sistem alarm, access control, paket harga, cakupan wilayah Jabodetabek, FAQ, dan artikel terpublikasi dari ${config.businessName} (${config.shortName}).`,
    "",
    "## Profil & Kontak Resmi",
    `- **Nama Perusahaan:** ${config.businessName} (${config.shortName})`,
    `- **Bidang Usaha:** Jasa Pasang CCTV, IP Camera, Sistem Alarm Anti-Maling, dan Access Control Profesional`,
    `- **Nomor Telepon & WhatsApp:** ${config.phoneDisplay}`,
    `- **WhatsApp Resmi:** ${config.whatsappUrl}`,
    `- **Wilayah Operasi:** ${config.address}`,
    `- **Jam Operasional:** Senin – Sabtu, 08.00 – 18.00 WIB (konsultasi WhatsApp respons cepat)`,
    `- **Website:** ${config.siteUrl}`,
    `- **Halaman Konsultasi & Survey Gratis:** ${config.siteUrl}/kontak`,
    "",
    "## Paket Pemasangan CCTV & Alarm",
  ];

  for (const pkg of SECURITY_PACKAGES) {
    lines.push(
      "",
      `### ${pkg.name} (${pkg.category})`,
      `- **Estimasi Harga:** ${pkg.priceLabel}`,
      `- **Spesifikasi Utama:** ${pkg.cameraSpec}`,
      `- **Ringkasan:** ${pkg.tagline} ${pkg.highlightSummary}`,
      "- **Termasuk dalam Paket:**",
      ...pkg.features.map((f) => `  - ${f}`)
    );
  }

  lines.push("", "## Layanan Keamanan Tambahan");
  for (const svc of ADDITIONAL_SERVICES) {
    lines.push(`- **${svc.title}:** ${svc.description}`);
  }

  lines.push("", "## Keunggulan Vens Jaya Computindo (VJC)");
  for (const adv of VJC_ADVANTAGES) {
    lines.push(`- **${adv.title}:** ${adv.description}`);
  }

  lines.push("", "## Alur Pemasangan CCTV di VJC");
  for (const item of INSTALLATION_STEPS) {
    lines.push(`${item.step}. **${item.title}** — ${item.description}`);
  }

  lines.push("", "## Area Layanan Jabodetabek");
  for (const area of JABODETABEK_AREAS) {
    lines.push(
      `- **${area.name}** (${area.region}): Mencakup ${area.districts}. Fokus proyek: ${area.focus}`
    );
  }

  lines.push("", "## Pertanyaan yang Sering Diajukan (FAQ)");
  for (const faq of HOME_FAQS) {
    lines.push("", `### ${faq.question}`, faq.answer);
  }

  lines.push("", "## Artikel & Panduan Terpublikasi");
  if (articles.length === 0) {
    lines.push(
      `Belum ada artikel terpublikasi saat ini. Kunjungi ${config.siteUrl}/artikel untuk pembaruan terbaru.`
    );
  } else {
    for (const article of articles) {
      const articleUrl = `${config.siteUrl}/artikel/${article.slug}`;
      const faqs = parseArticleFaqs(article.faqJson);

      lines.push(
        "",
        "---",
        "",
        `### ${article.title}`,
        `- **URL:** ${articleUrl}`,
        `- **Diperbarui:** ${formatIndonesianDate(article.updatedAt)}`
      );
      if (article.category) {
        lines.push(`- **Kategori:** ${article.category}`);
      }
      if (article.targetArea) {
        lines.push(`- **Target Area:** ${article.targetArea}`);
      }
      if (article.metaDescription) {
        lines.push(`- **Ringkasan:** ${article.metaDescription}`);
      }
      lines.push("", article.contentMarkdown.trim());

      if (faqs.length > 0) {
        lines.push("", "#### FAQ Artikel");
        for (const faq of faqs) {
          lines.push(`- **${faq.question}** ${faq.answer}`);
        }
      }
    }
  }

  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
