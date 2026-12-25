"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { getAttributionParams, trackEvent } from "./analytics";
import { JABODETABEK_CITIES, PROPERTY_TYPES } from "./site-data";

const DEFAULT_TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TURNSTILE_SCRIPT_ATTR = "data-vjc-turnstile";

interface TurnstileRenderOptions {
  sitekey: string;
  theme?: "light" | "dark" | "auto";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileScriptPromise: Promise<TurnstileApi | null> | null = null;

function loadTurnstileScript(): Promise<TurnstileApi | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileApi | null>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[${TURNSTILE_SCRIPT_ATTR}="true"]`
    );

    const handleLoad = () => {
      resolve(window.turnstile ?? null);
    };
    const handleError = () => {
      turnstileScriptPromise = null;
      resolve(null);
    };

    if (existing) {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      existing.addEventListener("load", handleLoad, { once: true });
      existing.addEventListener("error", handleError, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.setAttribute(TURNSTILE_SCRIPT_ATTR, "true");
    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

interface LeadFormProps {
  source: string;
  whatsappDigits: string;
  phoneDisplay: string;
  turnstileSiteKey?: string;
  variant?: "inline" | "full" | "compact";
  defaultPropertyType?: string;
  onSubmitted?: () => void;
}

export function LeadForm({
  source,
  whatsappDigits,
  phoneDisplay,
  turnstileSiteKey,
  variant = "inline",
  defaultPropertyType = "",
  onSubmitted,
}: LeadFormProps) {
  const effectiveTurnstileSiteKey =
    turnstileSiteKey?.trim() || DEFAULT_TURNSTILE_SITE_KEY;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState(defaultPropertyType);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [turnstileToken, setTurnstileToken] = useState("");

  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken("");
    const widgetId = turnstileWidgetIdRef.current;
    if (widgetId && typeof window !== "undefined" && window.turnstile) {
      try {
        window.turnstile.reset(widgetId);
      } catch {
        // Ignore widget reset failures if unmounted mid-flight
      }
    }
  }, []);

  useEffect(() => {
    if (!effectiveTurnstileSiteKey || submitted) {
      return;
    }

    let cancelled = false;

    void loadTurnstileScript().then((turnstile) => {
      if (cancelled || !turnstile || !turnstileContainerRef.current) {
        return;
      }
      if (turnstileWidgetIdRef.current) {
        return;
      }
      turnstileWidgetIdRef.current = turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: effectiveTurnstileSiteKey,
          theme: "light",
          callback: (token: string) => {
            if (!cancelled) {
              setTurnstileToken(token);
              setErrorMsg(null);
            }
          },
          "expired-callback": () => {
            if (!cancelled) {
              setTurnstileToken("");
            }
          },
          "error-callback": () => {
            if (!cancelled) {
              setTurnstileToken("");
            }
          },
        }
      );
    });

    return () => {
      cancelled = true;
      const widgetId = turnstileWidgetIdRef.current;
      turnstileWidgetIdRef.current = null;
      setTurnstileToken("");
      if (widgetId && typeof window !== "undefined" && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Ignore removal failures during teardown
        }
      }
    };
  }, [effectiveTurnstileSiteKey, submitted]);

  const isCompact = variant === "compact";

  const whatsappFollowupUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Halo Vens Jaya Computindo (VJC), saya ${name || "calon pelanggan"}${
      city ? ` dari ${city}` : ""
    }. Saya baru saja mengirim formulir konsultasi${
      propertyType ? ` untuk ${propertyType}` : ""
    }. Mohon info jadwal survey lokasi gratis.`
  )}`;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (effectiveTurnstileSiteKey && !turnstileToken) {
      setErrorMsg("Mohon selesaikan verifikasi keamanan terlebih dahulu.");
      return;
    }

    setSubmitting(true);

    try {
      const attribution = getAttributionParams();
      const res = await fetch("/api/public/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: isCompact ? undefined : email,
          city,
          propertyType,
          message,
          source,
          referrer: attribution.referrer || document.referrer || null,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          website,
          ...(effectiveTurnstileSiteKey ? { turnstileToken } : {}),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        resetTurnstile();
        setErrorMsg(
          data?.error ||
            "Gagal mengirim formulir. Silakan coba lagi atau hubungi kami lewat WhatsApp."
        );
        return;
      }

      resetTurnstile();
      trackEvent("form_submit");
      setSubmitted(true);
      onSubmitted?.();
    } catch {
      resetTurnstile();
      setErrorMsg(
        "Koneksi terganggu. Silakan coba lagi atau langsung hubungi WhatsApp kami."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-[#0F172A]">
          Permintaan Survey &amp; Konsultasi Terkirim
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Terima kasih, <span className="font-semibold text-[#0F172A]">{name}</span>.
          Tim teknis Vens Jaya Computindo akan segera menghubungi Anda melalui
          WhatsApp atau telepon.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <a
            href={whatsappFollowupUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Lanjut Chat WhatsApp ({phoneDisplay})
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setPhone("");
              setEmail("");
              setCity("");
              setPropertyType(defaultPropertyType);
              setMessage("");
            }}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Kirim Permintaan Lain
          </button>
        </div>
      </div>
    );
  }

  const inputClasses =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
      {/* Honeypot field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className={isCompact ? "space-y-3" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label
            htmlFor={`lead-name-${source}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nama Lengkap <span className="text-rose-600">*</span>
          </label>
          <input
            id={`lead-name-${source}`}
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor={`lead-phone-${source}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nomor WhatsApp / Telepon <span className="text-rose-600">*</span>
          </label>
          <input
            id={`lead-phone-${source}`}
            type="tel"
            required
            minLength={8}
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contoh: 0812 3456 7890"
            className={inputClasses}
          />
        </div>
      </div>

      <div className={isCompact ? "space-y-3" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label
            htmlFor={`lead-city-${source}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Area / Kota Lokasi
          </label>
          <select
            id={`lead-city-${source}`}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputClasses}
          >
            <option value="">Pilih area Jabodetabek...</option>
            {JABODETABEK_CITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`lead-property-${source}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Tipe Properti
          </label>
          <select
            id={`lead-property-${source}`}
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className={inputClasses}
          >
            <option value="">Pilih tipe properti...</option>
            {PROPERTY_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!isCompact && (
        <div>
          <label
            htmlFor={`lead-email-${source}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email (Opsional — untuk pengiriman penawaran PDF)
          </label>
          <input
            id={`lead-email-${source}`}
            type="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@perusahaan.co.id"
            className={inputClasses}
          />
        </div>
      )}

      <div>
        <label
          htmlFor={`lead-message-${source}`}
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Kebutuhan CCTV / Alarm
        </label>
        <textarea
          id={`lead-message-${source}`}
          rows={isCompact ? 2 : 3}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Contoh: Butuh pasang 4 kamera untuk rumah 2 lantai di BSD, ingin bisa dipantau dari HP."
          className={inputClasses}
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {effectiveTurnstileSiteKey && (
        <div
          ref={turnstileContainerRef}
          className="min-h-[65px]"
          aria-label="Verifikasi keamanan"
        />
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B0D8E] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#140a6d] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Mengirim Permintaan...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Minta Konsultasi &amp; Survey Gratis
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500">
        Respon cepat di jam kerja. Data Anda aman dan hanya digunakan untuk
        keperluan konsultasi VJC.
      </p>
    </form>
  );
}
