"use client";

import { useState, type FormEvent } from "react";
import {
  LEAD_STATUSES,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";
import { LeadDetailModal } from "@/components/admin/leads/LeadDetailModal";
import { LeadsFilterBar } from "@/components/admin/leads/LeadsFilterBar";
import { LeadsTable } from "@/components/admin/leads/LeadsTable";

interface LeadsManagerProps {
  initialLeads: SerializedLead[];
  initialCounts: LeadStatusCounts;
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Customer Leads Masuk
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola permintaan survey dan konsultasi CCTV dari calon pelanggan Vens
          Jaya Computindo.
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

      <LeadsFilterBar
        statusFilter={statusFilter}
        counts={counts}
        searchInput={searchInput}
        loading={loading}
        onStatusTab={handleStatusTab}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
      />

      <LeadsTable
        leads={leads}
        loading={loading}
        updatingId={updatingId}
        deletingId={deletingId}
        onUpdateStatus={(leadId, nextStatus) =>
          void handleUpdateStatus(leadId, nextStatus)
        }
        onSelectLead={setSelectedLead}
        onDelete={(lead) => void handleDelete(lead)}
      />

      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </div>
  );
}
