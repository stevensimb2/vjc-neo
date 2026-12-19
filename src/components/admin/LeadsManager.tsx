"use client";

import { useState, type FormEvent } from "react";
import {
  Eye,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Trash2,
  X,
  Building2,
} from "lucide-react";
import {
  formatWhatsAppHref,
  LEAD_STATUSES,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

interface LeadsManagerProps {
  initialLeads: SerializedLead[];
  initialCounts: LeadStatusCounts;
}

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

export default function LeadsManager({
  initialLeads,
  initialCounts,
}: LeadsManagerProps) {
  const [leads, setLeads] = useState<SerializedLead[]>(initialLeads);
  const [counts, setCounts] = useState<LeadStatusCounts>(initialCounts);
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<SerializedLead | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchLeads(nextStatus: "ALL" | LeadStatus, q: string) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (nextStatus !== "ALL") params.set("status", nextStatus);
      if (q.trim()) params.set("q", q.trim());

      const response = await fetch(`/api/admin/leads?${params.toString()}`);
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        leads?: SerializedLead[];
        counts?: LeadStatusCounts;
      };

      if (!response.ok || !data.leads) {
        setError(data.error || "Gagal memuat data leads.");
        return;
      }

      setLeads(data.leads);
      if (data.counts) setCounts(data.counts);
    } catch {
      setError("Gagal terhubung ke server saat memuat leads.");
    } finally {
      setLoading(false);
    }
  }

  function handleStatusTab(nextStatus: "ALL" | LeadStatus) {
    setStatusFilter(nextStatus);
    void fetchLeads(nextStatus, searchInput);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void fetchLeads(statusFilter, searchInput);
  }

  async function handleUpdateStatus(leadId: string, nextStatus: LeadStatus) {
    const existing = leads.find((item) => item.id === leadId);
    if (!existing || existing.status === nextStatus) return;

    setUpdatingId(leadId);
    setError(null);
    try {
      const response = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error || "Gagal mengubah status lead.");
        return;
      }

      setLeads((prev) => {
        const mapped = prev.map((item) =>
          item.id === leadId ? { ...item, status: nextStatus } : item
        );
        if (statusFilter !== "ALL") {
          return mapped.filter((item) => item.status === statusFilter);
        }
        return mapped;
      });

      setCounts((prev) => {
        const next = { ...prev };
        if ((LEAD_STATUSES as readonly string[]).includes(existing.status)) {
          next[existing.status as LeadStatus] = Math.max(
            0,
            next[existing.status as LeadStatus] - 1
          );
        }
        next[nextStatus] = next[nextStatus] + 1;
        return next;
      });

      if (selectedLead?.id === leadId) {
        setSelectedLead({ ...selectedLead, status: nextStatus });
      }
    } catch {
      setError("Koneksi gagal saat mengubah status lead.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(lead: SerializedLead) {
    const confirmed = window.confirm(
      `Hapus data lead "${lead.name}" secara permanen?`
    );
    if (!confirmed) return;

    setDeletingId(lead.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error || "Gagal menghapus lead.");
        return;
      }

      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setCounts((prev) => {
        const next = { ...prev, total: Math.max(0, prev.total - 1) };
        if ((LEAD_STATUSES as readonly string[]).includes(lead.status)) {
          next[lead.status as LeadStatus] = Math.max(
            0,
            next[lead.status as LeadStatus] - 1
          );
        }
        return next;
      });

      if (selectedLead?.id === lead.id) {
        setSelectedLead(null);
      }
    } catch {
      setError("Koneksi gagal saat menghapus lead.");
    } finally {
      setDeletingId(null);
    }
  }

  const filterTabs: Array<{ value: "ALL" | LeadStatus; label: string; count: number }> = [
    { value: "ALL", label: "Semua", count: counts.total },
    { value: "NEW", label: "NEW", count: counts.NEW },
    { value: "CONTACTED", label: "CONTACTED", count: counts.CONTACTED },
    { value: "SURVEY", label: "SURVEY", count: counts.SURVEY },
    { value: "CLOSED", label: "CLOSED", count: counts.CLOSED },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Customer Leads Masuk
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola permintaan survey dan konsultasi CCTV dari calon pelanggan Vens Jaya Computindo.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Filter & Search */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleStatusTab(tab.value)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? "border-[#1B0D8E] bg-[#1B0D8E] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  statusFilter === tab.value
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 lg:w-80">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama, WA, kota..."
              className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-xs text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#1B0D8E] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#160A75] disabled:opacity-60"
          >
            {loading ? "..." : "Cari"}
          </button>
        </form>
      </div>

      {/* Table */}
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
                              handleUpdateStatus(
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
                            onClick={() => setSelectedLead(lead)}
                            title="Detail lead"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(lead)}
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

      {/* Lead Detail Modal */}
      {selectedLead && (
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
                  {selectedLead.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Masuk: {formatDate(selectedLead.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                aria-label="Tutup detail"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-slate-500">Telepon / WA</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {selectedLead.phone}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Email</dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {selectedLead.email || "-"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Kota</dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {selectedLead.city || "-"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Tipe Properti</dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {selectedLead.propertyType || "-"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Sumber</dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {selectedLead.source || "Website"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Status</dt>
                <dd className="mt-0.5 font-semibold text-[#1B0D8E]">
                  {selectedLead.status}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold text-slate-500">
                  UTM (Source / Medium / Campaign)
                </dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {[
                    selectedLead.utmSource,
                    selectedLead.utmMedium,
                    selectedLead.utmCampaign,
                  ]
                    .filter(Boolean)
                    .join(" / ") || "-"}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <p className="mb-1 text-xs font-semibold text-slate-500">
                Pesan Pelanggan
              </p>
              <div className="rounded-xl border border-slate-200 p-3 text-sm text-[#0F172A] whitespace-pre-wrap">
                {selectedLead.message || "Tidak ada pesan tambahan."}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <a
                href={formatWhatsAppHref(selectedLead.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#059669]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Hubungi via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
