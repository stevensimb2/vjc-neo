import { ImageResponse } from "next/og";
import { getBusinessConfig } from "@/components/customer/site-config";
import {
  extractSiteHost,
  OG_IMAGE_SIZE,
  renderBrandOgCard,
} from "@/lib/og-card";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt =
  "Vens Jaya Computindo (VJC) — Jasa Pasang CCTV & Sistem Keamanan";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const config = await getBusinessConfig();
  const siteHost = extractSiteHost(config.siteUrl);

  return new ImageResponse(
    renderBrandOgCard({
      businessName: config.businessName,
      phoneDisplay: config.phoneDisplay,
      siteHost,
    }),
    { ...size }
  );
}
