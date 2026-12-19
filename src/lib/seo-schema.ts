import { SERVICE_AREAS } from "@/data/service-areas";

const DEFAULT_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://vensjayacomputindo.com"
).replace(/\/+$/, "");

export const VJC_CONFIG = {
  name: "Vens Jaya Computindo",
  short: "VJC",
  siteUrl: DEFAULT_SITE_URL,
  phone: {
    display: "+62 851 7303 8819",
    tel: "+6285173038819",
    whatsapp: "https://wa.me/6285173038819",
  },
  logo: "/logo-vjc.png",
  logoUrl: `${DEFAULT_SITE_URL}/logo-vjc.png`,
  address: "Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi)",
  areaServed: SERVICE_AREAS.map((area) => area.name),
};

export interface SeoBusinessConfig {
  businessName: string;
  shortName: string;
  phoneDisplay: string;
  whatsappUrl: string;
  address: string;
  siteUrl: string;
  logoUrl: string;
}

export interface ServiceOfferItem {
  name: string;
  tagline: string;
  cameraSpec: string;
  priceNumeric: number;
}

export interface FaqSchemaItem {
  question: string;
  answer: string;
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

function resolveBusinessConfig(
  config?: Partial<SeoBusinessConfig>
): SeoBusinessConfig {
  const siteUrl = (config?.siteUrl || VJC_CONFIG.siteUrl).replace(/\/+$/, "");
  return {
    businessName: config?.businessName || VJC_CONFIG.name,
    shortName: config?.shortName || VJC_CONFIG.short,
    phoneDisplay: config?.phoneDisplay || VJC_CONFIG.phone.display,
    whatsappUrl: config?.whatsappUrl || VJC_CONFIG.phone.whatsapp,
    address: config?.address || VJC_CONFIG.address,
    siteUrl,
    logoUrl: config?.logoUrl || `${siteUrl}${VJC_CONFIG.logo}`,
  };
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildLocalBusinessJsonLd(config?: Partial<SeoBusinessConfig>) {
  const resolved = resolveBusinessConfig(config);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${resolved.siteUrl}/#localbusiness`,
    name: resolved.businessName,
    alternateName: resolved.shortName,
    description:
      "Vens Jaya Computindo (VJC) adalah spesialis jasa pasang CCTV, IP Camera, sistem alarm, dan access control profesional untuk rumah, ruko, kantor, dan gudang di wilayah Jabodetabek.",
    url: resolved.siteUrl,
    logo: resolved.logoUrl,
    image: resolved.logoUrl,
    telephone: resolved.phoneDisplay,
    priceRange: "Rp 3.450.000 - Rp 50.000.000+",
    address: {
      "@type": "PostalAddress",
      streetAddress: resolved.address,
      addressRegion: "DKI Jakarta & Jabodetabek",
      addressCountry: "ID",
    },
    areaServed: SERVICE_AREAS.map((area) => ({
      "@type": "AdministrativeArea",
      name: area.name,
    })),
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: resolved.phoneDisplay,
        contactType: "customer service",
        areaServed: "ID",
        availableLanguage: ["Indonesian"],
        url: resolved.whatsappUrl,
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
    sameAs: [resolved.whatsappUrl],
  };
}

export function buildServicesJsonLd(
  config?: Partial<SeoBusinessConfig>,
  offers?: ServiceOfferItem[]
) {
  const resolved = resolveBusinessConfig(config);
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${resolved.siteUrl}/#service`,
    serviceType: "Jasa Pasang CCTV, Sistem Alarm, dan Access Control",
    name: "Layanan Instalasi CCTV & Sistem Keamanan Jabodetabek",
    description:
      "Pemasangan CCTV dan sistem alarm bergaransi resmi untuk rumah, ruko, kantor, gudang, dan pabrik di Jabodetabek oleh Vens Jaya Computindo (VJC).",
    provider: {
      "@type": "LocalBusiness",
      "@id": `${resolved.siteUrl}/#localbusiness`,
      name: resolved.businessName,
      telephone: resolved.phoneDisplay,
      url: resolved.siteUrl,
    },
    areaServed: SERVICE_AREAS.map((area) => area.name),
  };

  if (offers && offers.length > 0) {
    schema.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: `Paket CCTV & Alarm ${resolved.businessName}`,
      itemListElement: offers.map((pkg, idx) => ({
        "@type": "Offer",
        position: idx + 1,
        priceCurrency: "IDR",
        price: pkg.priceNumeric,
        availability: "https://schema.org/InStock",
        url: `${resolved.siteUrl}/#paket`,
        itemOffered: {
          "@type": "Service",
          name: pkg.name,
          description: `${pkg.tagline} (${pkg.cameraSpec})`,
        },
      })),
    };
  }

  return schema;
}

export function buildFaqPageJsonLd(faqs: FaqSchemaItem[]) {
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

export function buildArticleJsonLd(
  config: Partial<SeoBusinessConfig>,
  article: ArticleJsonLdInput
) {
  const resolved = resolveBusinessConfig(config);
  const articleUrl = `${resolved.siteUrl}/artikel/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.metaTitle || article.title,
    description:
      article.metaDescription ||
      `Panduan ${article.title} oleh ${resolved.businessName}.`,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    image: [resolved.logoUrl],
    inLanguage: "id-ID",
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    articleSection: article.category || "Sistem Keamanan & CCTV",
    keywords: article.keywords || undefined,
    author: {
      "@type": "Organization",
      name: resolved.businessName,
      url: resolved.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: resolved.businessName,
      url: resolved.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: resolved.logoUrl,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  config: Partial<SeoBusinessConfig>,
  items: Array<{ name: string; path: string }>
) {
  const resolved = resolveBusinessConfig(config);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${resolved.siteUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

// Backwards-compatible aliases used by Phase 1D callers
export function buildLocalBusinessSchema() {
  return buildLocalBusinessJsonLd();
}

export function buildServiceSchema(
  serviceName: string,
  description?: string,
  areaName?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: serviceName,
    description:
      description ||
      `Layanan ${serviceName} dari ${VJC_CONFIG.name} di area ${areaName || "Jabodetabek"}.`,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${VJC_CONFIG.siteUrl}/#localbusiness`,
      name: VJC_CONFIG.name,
      image: VJC_CONFIG.logoUrl,
      telephone: VJC_CONFIG.phone.display,
      url: VJC_CONFIG.siteUrl,
    },
    areaServed: {
      "@type": "City",
      name: areaName || "Jabodetabek",
    },
  };
}

export function buildArticleSchema(article: {
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  url: string;
  image?: string;
}) {
  const slug = article.url.split("/").filter(Boolean).pop() || "artikel";
  const createdAt = new Date(article.datePublished);
  const updatedAt = new Date(article.dateModified || article.datePublished);
  const schema = buildArticleJsonLd(
    {
      logoUrl: article.image || VJC_CONFIG.logoUrl,
    },
    {
      slug,
      title: article.title,
      metaDescription: article.description,
      createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
      updatedAt: Number.isNaN(updatedAt.getTime()) ? new Date() : updatedAt,
    }
  );
  return {
    ...schema,
    url: article.url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": article.url,
    },
  };
}

export function buildFaqSchema(faqs: FaqSchemaItem[]) {
  return buildFaqPageJsonLd(faqs);
}
