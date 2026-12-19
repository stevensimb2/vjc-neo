"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, MessageCircle, X } from "lucide-react";
import { LeadForm } from "./LeadForm";
import { trackEvent } from "./analytics";

interface FloatingLeadWidgetProps {
  whatsappUrl: string;
  whatsappDigits: string;
  phoneDisplay: string;
}

export function FloatingLeadWidget({
  whatsappUrl,
  whatsappDigits,
  phoneDisplay,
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
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          role="dialog"
          aria-label="Formulir Konsultasi Cepat Vens Jaya Computindo"
          className="w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#0F172A] px-5 py-4 text-white">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0EA5E9]">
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
              variant="compact"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B0D8E] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-white/15 transition hover:bg-[#140a6d]"
        >
          <ClipboardCheck className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
          <span className="hidden sm:inline">Survey Gratis</span>
          <span className="sm:hidden">Konsultasi</span>
        </button>

        <a
          href={directWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat WhatsApp Vens Jaya Computindo ${phoneDisplay}`}
          onClick={() => trackEvent("whatsapp_click")}
          className="inline-flex items-center gap-2 rounded-full bg-[#10B981] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-600"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
