export const VJC_CONFIG = {
  name: "Vens Jaya Computindo",
  short: "VJC",
  phone: {
    display: "+62 851 7303 8819",
    tel: "+6285173038819",
    whatsapp: "https://wa.me/6285173038819",
  },
  logo: "/logo-vjc.png",
  areaServed: ["Jakarta Selatan", "Jakarta Pusat", "Jakarta Barat", "Jakarta Utara", "Jakarta Timur", "Bogor", "Depok", "Tangerang", "Bekasi"],
};

export function buildLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: VJC_CONFIG.name,
    image: VJC_CONFIG.logo,
    url: "https://vensjaya.com", // Assume this is the domain
    telephone: VJC_CONFIG.phone.display,
    priceRange: "$$-$$$",
    areaServed: VJC_CONFIG.areaServed.map((area) => ({
      "@type": "City",
      name: area,
    })),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "17:00",
    },
  };
}

export function buildServiceSchema(serviceName: string, description?: string, areaName?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: serviceName,
    description: description || `Layanan ${serviceName} dari Vens Jaya Computindo di area ${areaName || "Jabodetabek"}.`,
    provider: {
      "@type": "LocalBusiness",
      name: VJC_CONFIG.name,
      image: VJC_CONFIG.logo,
      telephone: VJC_CONFIG.phone.display,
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
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    image: article.image || VJC_CONFIG.logo,
    author: {
      "@type": "Organization",
      name: VJC_CONFIG.name,
    },
    publisher: {
      "@type": "Organization",
      name: VJC_CONFIG.name,
      logo: {
        "@type": "ImageObject",
        url: VJC_CONFIG.logo,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": article.url,
    },
    inLanguage: "id",
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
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
