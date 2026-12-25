"use client";

import {
  Building2,
  Eye,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Trash2,
} from "lucide-react";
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

interface LeadsTableProps {
  leads: SerializedLead[];
  loading: boolean;
  updatingId: string | null;
  deletingId: string | null;
  onUpdateStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onSelectLead: (lead: SerializedLead) => void;
  onDelete: (lead: SerializedLead) => void;
}

export function LeadsTable({
  leads,
  loading,
  updatingId,
  deletingId,
  onUpdateStatus,
  onSelectLead,
  onDelete,
}: LeadsTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {loading && leads.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1B0D8E]" />
          Memuat data leads...
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
          Tidak ada lead yang sesuai dengan filter saat ini.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">Pelanggan</th>
                <th className="pb-2.5 pr-3 font-semibold">Kota / Properti</th>
                <th className="pb-2.5 pr-3 font-semibold">Sumber / UTM</th>
                <th className="pb-2.5 pr-3 font-semibold">Tanggal</th>
                <th className="pb-2.5 pr-3 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => {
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
                      <div className="mt-0.5 flex flex-wrap items-center gap-3">
                        <a
                          href={formatWhatsAppHref(lead.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#10B981] hover:underline"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>{lead.phone}</span>
                        </a>
                        {lead.email && (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Mail className="h-3 w-3" />
                            {lead.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      <p className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>{lead.city || "-"}</span>
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                        <Building2 className="h-3 w-3" />
                        <span>{lead.propertyType || "-"}</span>
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      <p>{lead.source || "Website"}</p>
                      {(lead.utmSource || lead.utmCampaign) && (
                        <p className="mt-0.5 text-[11px] text-[#0369A1]">
                          {[lead.utmSource, lead.utmMedium, lead.utmCampaign]
                            .filter(Boolean)
                            .join(" / ")}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-slate-500">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label={`Status untuk ${lead.name}`}
                          value={statusKey}
                          disabled={updatingId === lead.id}
                          onChange={(e) =>
                            onUpdateStatus(
                              lead.id,
                              e.target.value as LeadStatus
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none ${STATUS_BADGE_CLASSES[statusKey]}`}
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
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectLead(lead)}
                          title="Detail lead"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(lead)}
                          disabled={deletingId === lead.id}
                          title="Hapus lead"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        >
                          {deletingId === lead.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
