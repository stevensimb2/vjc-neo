"use client";

export type AnalyticsEventType =
  | "page_view"
  | "whatsapp_click"
  | "phone_click"
  | "form_submit";

export interface AttributionParams {
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

const STORAGE_KEY = "vjc_attribution_v1";

function readStoredAttribution(): AttributionParams {
  if (typeof window === "undefined") {
    return {
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    };
  }
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        referrer: null,
        utmSource: null,
        utmMedium: null,
        utmCampaign: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<AttributionParams>;
    return {
      referrer: parsed.referrer || null,
      utmSource: parsed.utmSource || null,
      utmMedium: parsed.utmMedium || null,
      utmCampaign: parsed.utmCampaign || null,
    };
  } catch {
    return {
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    };
  }
}

export function captureAttribution(): AttributionParams {
  if (typeof window === "undefined") {
    return {
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    };
  }

  const stored = readStoredAttribution();
  const params = new URLSearchParams(window.location.search);

  const utmSource = params.get("utm_source")?.trim() || stored.utmSource;
  const utmMedium = params.get("utm_medium")?.trim() || stored.utmMedium;
  const utmCampaign = params.get("utm_campaign")?.trim() || stored.utmCampaign;

  let referrer = stored.referrer;
  if (!referrer && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.origin !== window.location.origin) {
        referrer = document.referrer;
      }
    } catch {
      referrer = document.referrer;
    }
  }

  const merged: AttributionParams = {
    referrer: referrer || null,
    utmSource: utmSource || null,
    utmMedium: utmMedium || null,
    utmCampaign: utmCampaign || null,
  };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  return merged;
}

export function getAttributionParams(): AttributionParams {
  return captureAttribution();
}

export function trackEvent(
  eventType: AnalyticsEventType,
  customPath?: string
): void {
  if (typeof window === "undefined") return;

  const attribution = captureAttribution();
  const path =
    customPath ||
    `${window.location.pathname}${window.location.search || ""}` ||
    "/";

  const payload = JSON.stringify({
    eventType,
    path,
    referrer: attribution.referrer || document.referrer || null,
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
  });

  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      const sent = navigator.sendBeacon("/api/public/track", blob);
      if (sent) return;
    }

    void fetch("/api/public/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt customer interaction
  }
}
