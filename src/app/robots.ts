import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/components/customer/site-config";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  const allowedPublic = ["/"];
  const disallowedPrivate = ["/admin", "/admin/", "/api/"];

  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
      {
        userAgent: "GPTBot",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
      {
        userAgent: "PerplexityBot",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
      {
        userAgent: "ClaudeBot",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
      {
        userAgent: "Google-Extended",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
      {
        userAgent: "*",
        allow: allowedPublic,
        disallow: disallowedPrivate,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
