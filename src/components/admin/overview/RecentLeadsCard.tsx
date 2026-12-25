"use client";

import Link from "next/link";
import { ArrowRight, Loader2, MessageCircle } from "lucide-react";
import {
  formatWhatsAppHref,
  LEAD_STATUSES,
  type LeadStatus,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

const STATUS_BADGE_CLASSES: Record<LeadStatus, string> = {
  NEW: "border-[#0EA5E9]/30 bg-[#0EA5E9]/10 text-[#0369A1]",
  CONTACTED: "border-amber-300 bg-amber-50 text-amber-800",
  SURVEY: "border-[#1B0D8E]/30 bg-[#1B0D8E]/10 text-[#1B0D8E]",
  CLOSED: "border-[#10B981]/30 bg-[#10B981]/10 text-[#065F46]",
};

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

interface RecentLeadsCardProps {
  recentLeads: SerializedLead[];
  updatingId: string | null;
  onStatusChange: (leadId: string, nextStatus: LeadStatus) => void;
}

export function RecentLeadsCard({
  recentLeads,
  updatingId,
  onStatusChange,
}: RecentLeadsCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Customer Lead Terbaru
          </h2>
          <p className="text-xs text-slate-500">
            Ubah status tindak lanjut langsung dari tabel (NEW, CONTACTED,
            SURVEY, CLOSED).
          </p>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B0D8E] hover:underline"
        >
          <span>Lihat Semua Leads</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {recentLeads.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
          Belum ada customer lead masuk.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">Nama & Kontak</th>
                <th className="pb-2.5 pr-3 font-semibold">Kota / Properti</th>
                <th className="pb-2.5 pr-3 font-semibold">Sumber / UTM</th>
                <th className="pb-2.5 pr-3 font-semibold">Waktu Masuk</th>
                <th className="pb-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLeads.map((lead) => {
                const statusKey = (LEAD_STATUSES as readonly string[]).includes(
                  lead.status
                )
                  ? (lead.status as LeadStatus)
                  : "NEW";
                return (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#0F172A]">
                        {lead.name}
                      </p>
                      <a
                        href={formatWhatsAppHref(lead.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#10B981] hover:underline"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>{lead.phone}</span>
                      </a>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      <p>{lead.city || "-"}</p>
                      <p className="text-[11px] text-slate-400">
                        {lead.propertyType || "Properti tidak disebut"}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      <p>{lead.source || "Website"}</p>
                      {lead.utmSource && (
                        <p className="text-[11px] text-[#0369A1]">
                          utm: {lead.utmSource}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-slate-500">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Ubah status untuk ${lead.name}`}
                          value={statusKey}
                          disabled={updatingId === lead.id}
                          onChange={(e) =>
                            onStatusChange(
                              lead.id,
                              e.target.value as LeadStatus
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none transition ${STATUS_BADGE_CLASSES[statusKey]}`}
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {updatingId === lead.id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B0D8E]" />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
