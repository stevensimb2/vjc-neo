export interface SeoKeywordItem {
  id: string;
  keyword: string;
  category: string;
  intent: "informational" | "commercial" | "transactional" | "local";
  targetArea?: string;
  priority: "high" | "medium" | "low";
  notes?: string;
}

export interface ServiceAreaItem {
  slug: string;
  name: string;
  province: string;
  region: string;
  description: string;
  highlights: string[];
  postalCodes?: string[];
  isPrimary?: boolean;
}

export interface EmailTemplateItem {
  id: string;
  name: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
  category: "cold-outreach" | "follow-up" | "proposal" | "maintenance";
  variables: string[];
}
