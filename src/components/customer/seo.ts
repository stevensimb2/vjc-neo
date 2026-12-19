import type { BusinessConfig } from "./site-config";
import { JABODETABEK_AREAS, SECURITY_PACKAGES, type FaqEntry } from "./site-data";

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildLocalBusinessJsonLd(config: BusinessConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${config.siteUrl}/#localbusiness`,
    name: config.businessName,
    alternateName: config.shortName,
    description:
      "Vens Jaya Computindo (VJC) adalah spesialis jasa pasang CCTV, IP Camera, sistem alarm, dan access control profesional untuk rumah, ruko, kantor, dan gudang di wilayah Jabodetabek.",
    url: config.siteUrl,
    logo: config.logoUrl,
    image: config.logoUrl,
    telephone: config.phoneDisplay,
    priceRange: "Rp 3.450.000 - Rp 50.000.000+",
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address,
      addressRegion: "DKI Jakarta & Jabodetabek",
      addressCountry: "ID",
    },
    areaServed: JABODETABEK_AREAS.map((area) => ({
      "@type": "AdministrativeArea",
      name: area.name,
    })),
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: config.phoneDisplay,
        contactType: "customer service",
        areaServed: "ID",
        availableLanguage: ["Indonesian"],
        url: config.whatsappUrl,
      },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:00",
        closes: "18:00",
      },
    ],
    sameAs: [config.whatsappUrl],
  };
}

export function buildServicesJsonLd(config: BusinessConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${config.siteUrl}/#service`,
    serviceType: "Jasa Pasang CCTV, Sistem Alarm, dan Access Control",
    name: "Layanan Instalasi CCTV & Sistem Keamanan Jabodetabek",
    description:
      "Pemasangan CCTV dan sistem alarm bergaransi resmi untuk rumah, ruko, kantor, gudang, dan pabrik di Jabodetabek oleh Vens Jaya Computindo (VJC).",
    provider: {
      "@type": "LocalBusiness",
      "@id": `${config.siteUrl}/#localbusiness`,
      name: config.businessName,
      telephone: config.phoneDisplay,
      url: config.siteUrl,
    },
    areaServed: [
      "Jakarta",
      "Bogor",
      "Depok",
      "Tangerang",
      "Tangerang Selatan",
      "Bekasi",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Paket CCTV & Alarm Vens Jaya Computindo",
      itemListElement: SECURITY_PACKAGES.map((pkg, idx) => ({
        "@type": "Offer",
        position: idx + 1,
        priceCurrency: "IDR",
        price: pkg.priceNumeric,
        availability: "https://schema.org/InStock",
        url: `${config.siteUrl}/#paket`,
        itemOffered: {
          "@type": "Service",
          name: pkg.name,
          description: `${pkg.tagline} (${pkg.cameraSpec})`,
        },
      })),
    },
  };
}

export function buildFaqPageJsonLd(faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export interface ArticleJsonLdInput {
  slug: string;
  title: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  category?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function buildArticleJsonLd(
  config: BusinessConfig,
  article: ArticleJsonLdInput
) {
  const articleUrl = `${config.siteUrl}/artikel/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.metaTitle || article.title,
    description:
      article.metaDescription ||
      `Panduan ${article.title} oleh ${config.businessName}.`,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    image: [config.logoUrl],
    inLanguage: "id-ID",
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    articleSection: article.category || "Sistem Keamanan & CCTV",
    keywords: article.keywords || undefined,
    author: {
      "@type": "Organization",
      name: config.businessName,
      url: config.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: config.businessName,
      url: config.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: config.logoUrl,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  config: BusinessConfig,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${config.siteUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}
