import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getBusinessConfig } from "@/components/customer/site-config";
import {
  ADDITIONAL_SERVICES,
  JABODETABEK_AREAS,
  SECURITY_PACKAGES,
} from "@/components/customer/site-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getBusinessConfig();

  let articles: Array<{
    slug: string;
    title: string;
    metaDescription: string | null;
    category: string | null;
    targetArea: string | null;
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
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    articles = [];
  }

  const lines: string[] = [
    `# ${config.businessName} (${config.shortName})`,
    "",
    `> ${config.businessName} (${config.shortName}) adalah penyedia jasa pasang CCTV, IP Camera, sistem alarm anti-maling, dan access control profesional di wilayah Jabodetabek untuk rumah tinggal, ruko, kantor, dan gudang/pabrik dengan layanan survey lokasi gratis dan garansi resmi.`,
    "",
    "## Informasi Kontak & Identitas",
    `- Nama Perusahaan: ${config.businessName} (${config.shortName})`,
    `- Telepon / WhatsApp: ${config.phoneDisplay}`,
    `- Link WhatsApp: ${config.whatsappUrl}`,
    `- Wilayah Layanan Utama: ${config.address}`,
    `- Website: ${config.siteUrl}`,
    `- Versi Lengkap untuk AI: ${config.siteUrl}/llms-full.txt`,
    "",
    "## Halaman Utama",
    `- [Beranda — Jasa Pasang CCTV & Sistem Keamanan](${config.siteUrl}/): Profil layanan, paket CCTV & alarm, area layanan Jabodetabek, keunggulan VJC, dan FAQ.`,
    `- [Artikel & Panduan CCTV](${config.siteUrl}/artikel): Kumpulan panduan pemilihan, harga, dan tips perawatan sistem keamanan CCTV.`,
    `- [Kontak & Survey Lokasi Gratis](${config.siteUrl}/kontak): Formulir konsultasi gratis dan penjadwalan survey lokasi di Jabodetabek.`,
    "",
    "## Paket CCTV & Alarm Utama",
    ...SECURITY_PACKAGES.map(
      (pkg) =>
        `- **${pkg.name}** (${pkg.category}) — ${pkg.priceLabel}: ${pkg.cameraSpec}. ${pkg.tagline}`
    ),
    "",
    "## Layanan Tambahan",
    ...ADDITIONAL_SERVICES.map(
      (svc) => `- **${svc.title}**: ${svc.description}`
    ),
    "",
    "## Area Layanan Jabodetabek",
    ...JABODETABEK_AREAS.map(
      (area) => `- **${area.name}** (${area.region}): ${area.districts}`
    ),
    "",
    "## Artikel Terpublikasi",
  ];

  if (articles.length === 0) {
    lines.push(
      `- Lihat daftar panduan terbaru di [${config.siteUrl}/artikel](${config.siteUrl}/artikel).`
    );
  } else {
    for (const article of articles) {
      const metaParts = [article.category, article.targetArea]
        .filter(Boolean)
        .join(" • ");
      const desc = article.metaDescription
        ? `: ${article.metaDescription}`
        : "";
      const suffix = metaParts ? ` (${metaParts})` : "";
      lines.push(
        `- [${article.title}](${config.siteUrl}/artikel/${article.slug})${suffix}${desc}`
      );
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
