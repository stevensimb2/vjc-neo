"use client";

import { MessageCircle, X } from "lucide-react";
import {
  formatWhatsAppHref,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

interface LeadDetailModalProps {
  lead: SerializedLead;
  onClose: () => void;
}

export function LeadDetailModal({ lead, onClose }: LeadDetailModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-detail-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2
              id="lead-detail-title"
              className="text-lg font-bold text-[#0F172A]"
            >
              {lead.name}
            </h2>
            <p className="text-xs text-slate-500">
              Masuk: {formatDate(lead.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-500">Telepon / WA</dt>
            <dd className="mt-0.5 font-medium text-[#0F172A]">{lead.phone}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Email</dt>
            <dd className="mt-0.5 text-[#0F172A]">{lead.email || "-"}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Kota</dt>
            <dd className="mt-0.5 text-[#0F172A]">{lead.city || "-"}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Tipe Properti</dt>
            <dd className="mt-0.5 text-[#0F172A]">
              {lead.propertyType || "-"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Sumber</dt>
            <dd className="mt-0.5 text-[#0F172A]">
              {lead.source || "Website"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Status</dt>
            <dd className="mt-0.5 font-semibold text-[#1B0D8E]">
              {lead.status}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-semibold text-slate-500">
              UTM (Source / Medium / Campaign)
            </dt>
            <dd className="mt-0.5 text-[#0F172A]">
              {[lead.utmSource, lead.utmMedium, lead.utmCampaign]
                .filter(Boolean)
                .join(" / ") || "-"}
            </dd>
          </div>
        </dl>

        <div className="mt-4">
          <p className="mb-1 text-xs font-semibold text-slate-500">
            Pesan Pelanggan
          </p>
          <div className="whitespace-pre-wrap rounded-xl border border-slate-200 p-3 text-sm text-[#0F172A]">
            {lead.message || "Tidak ada pesan tambahan."}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <a
            href={formatWhatsAppHref(lead.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#059669]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Hubungi via WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
