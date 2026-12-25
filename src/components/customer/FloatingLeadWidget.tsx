"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, MessageCircle, X } from "lucide-react";
import { LeadForm } from "./LeadForm";
import { trackEvent } from "./analytics";

interface FloatingLeadWidgetProps {
  whatsappUrl: string;
  whatsappDigits: string;
  phoneDisplay: string;
  turnstileSiteKey?: string;
}

export function FloatingLeadWidget({
  whatsappUrl,
  whatsappDigits,
  phoneDisplay,
  turnstileSiteKey,
}: FloatingLeadWidgetProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const directWaUrl = `${whatsappUrl}?text=${encodeURIComponent(
    "Halo Vens Jaya Computindo (VJC), saya ingin konsultasi jasa pasang CCTV & sistem keamanan."
  )}`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-end gap-3 md:inset-x-auto md:right-6 md:bottom-6">
      {open && (
        <div
          role="dialog"
          aria-label="Formulir Konsultasi Cepat Vens Jaya Computindo"
          className="mx-3 w-[calc(100%-1.5rem)] max-w-sm overflow-hidden border border-slate-300 bg-white shadow-2xl md:mx-0 md:w-[24rem]"
        >
          <div className="flex items-center justify-between bg-[#0F172A] px-5 py-4 text-white">
            <div>
              <p className="text-xs font-semibold text-[#0EA5E9]">
                VENS JAYA COMPUTINDO (VJC)
              </p>
              <h2 className="mt-0.5 text-base font-bold">
                Jadwalkan Survey Gratis
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup formulir konsultasi"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="max-h-[75vh] overflow-y-auto p-5">
            <LeadForm
              source="floating_widget"
              whatsappDigits={whatsappDigits}
              phoneDisplay={phoneDisplay}
              turnstileSiteKey={turnstileSiteKey}
              variant="compact"
            />
          </div>
        </div>
      )}

      <div className="grid w-full grid-cols-2 border-t border-white/15 bg-[#0F172A] pb-[env(safe-area-inset-bottom)] md:flex md:w-auto md:items-center md:gap-2.5 md:border-0 md:bg-transparent md:pb-0">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center justify-center gap-2 bg-[#1B0D8E] px-4 py-4 text-sm font-bold text-white transition hover:bg-[#140a6d] md:rounded-md md:py-3 md:shadow-lg md:ring-1 md:ring-white/15"
        >
          <ClipboardCheck className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
          <span className="hidden md:inline">Survey Gratis</span>
          <span className="md:hidden">Survey Gratis</span>
        </button>

        <a
          href={directWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat WhatsApp Vens Jaya Computindo ${phoneDisplay}`}
          onClick={() => trackEvent("whatsapp_click")}
          className="inline-flex items-center justify-center gap-2 bg-[#10B981] px-4 py-4 text-sm font-bold text-[#04231a] transition hover:bg-[#34d399] md:rounded-md md:py-3 md:shadow-lg"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
