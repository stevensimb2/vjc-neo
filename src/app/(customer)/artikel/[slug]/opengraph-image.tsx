import { ImageResponse } from "next/og";
import { getBusinessConfig } from "@/components/customer/site-config";
import {
  extractSiteHost,
  OG_IMAGE_SIZE,
  renderArticleOgCard,
  renderBrandOgCard,
} from "@/lib/og-card";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Artikel & Panduan CCTV — Vens Jaya Computindo (VJC)";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, article] = await Promise.all([
    getBusinessConfig(),
    prisma.article
      .findFirst({
        where: {
          slug,
          status: "PUBLISHED",
        },
        select: {
          title: true,
          category: true,
          targetArea: true,
        },
      })
      .catch(() => null),
  ]);

  const siteHost = extractSiteHost(config.siteUrl);

  if (!article) {
    return new ImageResponse(
      renderBrandOgCard({
        businessName: config.businessName,
        phoneDisplay: config.phoneDisplay,
        siteHost,
      }),
      { ...size }
    );
  }

  return new ImageResponse(
    renderArticleOgCard({
      title: article.title,
      category: article.category,
      targetArea: article.targetArea,
      businessName: config.businessName,
      phoneDisplay: config.phoneDisplay,
      siteHost,
    }),
    { ...size }
  );
}
