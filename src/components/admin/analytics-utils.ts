export const LEAD_STATUSES = ["NEW", "CONTACTED", "SURVEY", "CLOSED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const ANALYTICS_RANGES = ["7d", "30d", "90d", "all"] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

export const AI_REFERRER_DOMAINS: readonly string[] = [
  "chatgpt.com",
  "chat.openai.com",
  "openai.com",
  "perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "bard.google.com",
  "copilot.microsoft.com",
  "you.com",
  "poe.com",
  "phind.com",
  "meta.ai",
  "deepseek.com",
  "grok.com",
  "x.ai",
];

const AI_UTM_ALIASES = new Set<string>([
  "chatgpt",
  "openai",
  "perplexity",
  "claude",
  "gemini",
  "copilot",
  "deepseek",
  "grok",
  "phind",
  "poe",
  "meta_ai",
  "metaai",
]);

export interface NormalizedSource {
  source: string;
  category: "ai" | "utm" | "referral" | "direct";
  isAiReferrer: boolean;
}

export interface TrafficSourceStat {
  source: string;
  count: number;
  percentage: number;
  category: "ai" | "utm" | "referral" | "direct";
  isAiReferrer: boolean;
}

export interface PageStat {
  path: string;
  visits: number;
  percentage: number;
}

export interface ClickBreakdown {
  whatsapp_click: number;
  phone_click: number;
  form_submit: number;
  total: number;
}

export interface AggregatedAnalytics {
  totalVisits: number;
  totalEvents: number;
  aiVisits: number;
  clicks: ClickBreakdown;
  topSources: TrafficSourceStat[];
  aiSources: TrafficSourceStat[];
  topPages: PageStat[];
}

export interface AnalyticsEventLike {
  eventType: string;
  path: string;
  referrer?: string | null;
  utmSource?: string | null;
}

export interface SerializedLead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  propertyType: string | null;
  message: string | null;
  source: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  status: string;
  createdAt: string;
}

export type LeadStatusCounts = Record<LeadStatus, number> & { total: number };

export function createEmptyLeadCounts(): LeadStatusCounts {
  return { NEW: 0, CONTACTED: 0, SURVEY: 0, CLOSED: 0, total: 0 };
}

export function isAiDomain(value: string): boolean {
  const lower = value.trim().toLowerCase();
  if (!lower) return false;
  if (AI_UTM_ALIASES.has(lower)) return true;
  return AI_REFERRER_DOMAINS.some(
    (domain) => lower === domain || lower.endsWith(`.${domain}`)
  );
}

function extractHostname(referrer: string): string {
  const trimmed = referrer.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`
    );
    return parsed.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split("/")[0]
      .split("?")[0]
      .toLowerCase();
  }
}

export function normalizeTrafficSource(
  referrer?: string | null,
  utmSource?: string | null
): NormalizedSource {
  const cleanUtm = utmSource?.trim().toLowerCase() || "";
  if (cleanUtm) {
    const ai = isAiDomain(cleanUtm);
    return {
      source: cleanUtm,
      category: ai ? "ai" : "utm",
      isAiReferrer: ai,
    };
  }

  const host = referrer ? extractHostname(referrer) : "";
  if (host) {
    const ai = isAiDomain(host);
    return {
      source: host,
      category: ai ? "ai" : "referral",
      isAiReferrer: ai,
    };
  }

  return {
    source: "Direct / Tanpa Referrer",
    category: "direct",
    isAiReferrer: false,
  };
}

export function parseAnalyticsRange(raw?: string | null): AnalyticsRange {
  if (raw === "7d" || raw === "30d" || raw === "90d" || raw === "all") {
    return raw;
  }
  return "30d";
}

export function getRangeStartDate(range: AnalyticsRange): Date | undefined {
  const now = Date.now();
  switch (range) {
    case "7d":
      return new Date(now - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now - 30 * 24 * 60 * 60 * 1000);
    case "90d":
      return new Date(now - 90 * 24 * 60 * 60 * 1000);
    case "all":
      return undefined;
  }
}

const CLICK_EVENT_TYPES = new Set<string>([
  "whatsapp_click",
  "phone_click",
  "form_submit",
]);

function isVisitEvent(eventType: string): boolean {
  const normalized = eventType.trim().toLowerCase();
  return (
    normalized === "page_view" ||
    normalized === "pageview" ||
    normalized === "visit" ||
    !CLICK_EVENT_TYPES.has(normalized)
  );
}

export function aggregateAnalytics(
  events: readonly AnalyticsEventLike[]
): AggregatedAnalytics {
  let totalVisits = 0;
  let aiVisits = 0;
  const clicks: ClickBreakdown = {
    whatsapp_click: 0,
    phone_click: 0,
    form_submit: 0,
    total: 0,
  };

  const sourceMap = new Map<
    string,
    { count: number; category: NormalizedSource["category"]; isAiReferrer: boolean }
  >();
  const pageMap = new Map<string, number>();

  for (const event of events) {
    const type = event.eventType.trim().toLowerCase();

    if (type === "whatsapp_click") {
      clicks.whatsapp_click += 1;
      clicks.total += 1;
    } else if (type === "phone_click") {
      clicks.phone_click += 1;
      clicks.total += 1;
    } else if (type === "form_submit") {
      clicks.form_submit += 1;
      clicks.total += 1;
    }

    if (isVisitEvent(type)) {
      totalVisits += 1;

      const normalized = normalizeTrafficSource(event.referrer, event.utmSource);
      if (normalized.isAiReferrer) {
        aiVisits += 1;
      }

      const prev = sourceMap.get(normalized.source);
      if (prev) {
        prev.count += 1;
      } else {
        sourceMap.set(normalized.source, {
          count: 1,
          category: normalized.category,
          isAiReferrer: normalized.isAiReferrer,
        });
      }

      const pagePath = event.path.trim() || "/";
      pageMap.set(pagePath, (pageMap.get(pagePath) ?? 0) + 1);
    }
  }

  const allSources: TrafficSourceStat[] = Array.from(sourceMap.entries())
    .map(([source, meta]) => ({
      source,
      count: meta.count,
      percentage:
        totalVisits > 0 ? Math.round((meta.count / totalVisits) * 1000) / 10 : 0,
      category: meta.category,
      isAiReferrer: meta.isAiReferrer,
    }))
    .sort((a, b) => b.count - a.count);

  const topSources = allSources.slice(0, 12);
  const aiSources = allSources.filter((s) => s.isAiReferrer);

  const topPages: PageStat[] = Array.from(pageMap.entries())
    .map(([path, visits]) => ({
      path,
      visits,
      percentage:
        totalVisits > 0 ? Math.round((visits / totalVisits) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 8);

  return {
    totalVisits,
    totalEvents: events.length,
    aiVisits,
    clicks,
    topSources,
    aiSources,
    topPages,
  };
}

export function formatWhatsAppHref(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (!digits) return "https://wa.me/6285173038819";
  if (digits.startsWith("0")) {
    return `https://wa.me/62${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}
