import { getAllSettings } from "@/lib/settings";

export interface BusinessConfig {
  businessName: string;
  shortName: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappDigits: string;
  whatsappUrl: string;
  address: string;
  siteUrl: string;
  logoPath: string;
  logoUrl: string;
  turnstileSiteKey: string;
}

const DEFAULT_SITE_URL = "https://vjc.my.id";
const DEFAULT_BUSINESS_NAME = "Vens Jaya Computindo";
const DEFAULT_PHONE_DISPLAY = "+62 851 7303 8819";
const DEFAULT_WHATSAPP_DIGITS = "6285173038819";
const DEFAULT_ADDRESS = "Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi)";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP_DIGITS;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function buildTelHref(phoneDisplay: string, whatsappDigits: string): string {
  const cleaned = phoneDisplay.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return `tel:${cleaned}`;
  if (cleaned.length >= 8) return `tel:+${whatsappDigits}`;
  return `tel:+${DEFAULT_WHATSAPP_DIGITS}`;
}

export function buildWhatsAppUrl(
  whatsappDigits: string,
  prefillMessage?: string
): string {
  const digits = normalizeWhatsappDigits(whatsappDigits);
  const base = `https://wa.me/${digits}`;
  if (!prefillMessage || !prefillMessage.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(prefillMessage.trim())}`;
}

export async function getBusinessConfig(): Promise<BusinessConfig> {
  const settings = await getAllSettings();
  const siteUrl = getSiteUrl();

  const businessName =
    settings.BUSINESS_NAME?.trim() || DEFAULT_BUSINESS_NAME;
  const phoneDisplay =
    settings.BUSINESS_PHONE?.trim() || DEFAULT_PHONE_DISPLAY;
  const whatsappDigits = normalizeWhatsappDigits(
    settings.BUSINESS_WHATSAPP?.trim() || phoneDisplay
  );
  const address = settings.BUSINESS_ADDRESS?.trim() || DEFAULT_ADDRESS;

  return {
    businessName,
    shortName: "VJC",
    phoneDisplay,
    phoneHref: buildTelHref(phoneDisplay, whatsappDigits),
    whatsappDigits,
    whatsappUrl: `https://wa.me/${whatsappDigits}`,
    address,
    siteUrl,
    logoPath: "/logo-vjc.png",
    logoUrl: `${siteUrl}/logo-vjc.png`,
    turnstileSiteKey:
      process.env.TURNSTILE_SITE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
      "",
  };
}

export function formatIndonesianDate(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}
