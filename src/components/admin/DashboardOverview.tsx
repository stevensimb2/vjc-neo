"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  LEAD_STATUSES,
  type AggregatedAnalytics,
  type AnalyticsRange,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";
import { OverviewKpiCards } from "@/components/admin/overview/OverviewKpiCards";
import { RecentLeadsCard } from "@/components/admin/overview/RecentLeadsCard";
import { TopPagesCard } from "@/components/admin/overview/TopPagesCard";
import { TrafficBreakdownGrid } from "@/components/admin/overview/TrafficBreakdownGrid";

interface DashboardOverviewProps {
  initialRange: AnalyticsRange;
  initialAnalytics: AggregatedAnalytics;
  initialLeadCounts: LeadStatusCounts;
  initialRecentLeads: SerializedLead[];
}

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "90d", label: "90 Hari" },
  { value: "all", label: "Semua" },
];

export default function DashboardOverview({
  initialRange,
  initialAnalytics,
  initialLeadCounts,
  initialRecentLeads,
}: DashboardOverviewProps) {
  const [range, setRange] = useState<AnalyticsRange>(initialRange);
  const [analytics, setAnalytics] =
    useState<AggregatedAnalytics>(initialAnalytics);
  const [leadCounts, setLeadCounts] =
    useState<LeadStatusCounts>(initialLeadCounts);
  const [recentLeads, setRecentLeads] =
    useState<SerializedLead[]>(initialRecentLeads);
  const [loadingRange, setLoadingRange] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRangeChange(nextRange: AnalyticsRange) {
    if (nextRange === range) return;
    setRange(nextRange);
    setLoadingRange(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/analytics?range=${nextRange}`);
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        analytics?: AggregatedAnalytics;
        leadCounts?: LeadStatusCounts;
        recentLeads?: SerializedLead[];
      };

      if (!response.ok || !data.analytics) {
        setError(data.error || "Gagal memuat ulang analitik.");
        return;
      }

      setAnalytics(data.analytics);
      if (data.leadCounts) setLeadCounts(data.leadCounts);
      if (data.recentLeads) setRecentLeads(data.recentLeads);
    } catch {
      setError("Koneksi gagal saat memperbarui periode analitik.");
    } finally {
      setLoadingRange(false);
    }
  }

  async function handleStatusChange(leadId: string, nextStatus: LeadStatus) {
    const previousLead = recentLeads.find((l) => l.id === leadId);
    if (!previousLead || previousLead.status === nextStatus) return;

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
        setError(data.error || "Gagal memperbarui status lead.");
        return;
      }

      setRecentLeads((prev) =>
        prev.map((item) =>
          item.id === leadId ? { ...item, status: nextStatus } : item
        )
      );

      setLeadCounts((prev) => {
        const next = { ...prev };
        if ((LEAD_STATUSES as readonly string[]).includes(previousLead.status)) {
          next[previousLead.status as LeadStatus] = Math.max(
            0,
            next[previousLead.status as LeadStatus] - 1
          );
        }
        next[nextStatus] = next[nextStatus] + 1;
        return next;
      });
    } catch {
      setError("Gagal terhubung ke server saat mengubah status lead.");
    } finally {
      setUpdatingId(null);
    }
  }

  const clickTotal = analytics.clicks.total;
  const aiShare =
    analytics.totalVisits > 0
      ? Math.round((analytics.aiVisits / analytics.totalVisits) * 1000) / 10
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Ringkasan Analitik & Leads
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau kunjungan website, referrer AI, klik konversi, dan prospek
            masuk VJC.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => void handleRangeChange(opt.value)}
              disabled={loadingRange}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                range === opt.value
                  ? "bg-[#1B0D8E] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
          {loadingRange && (
            <Loader2 className="mx-1.5 h-3.5 w-3.5 animate-spin text-[#1B0D8E]" />
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <OverviewKpiCards
        analytics={analytics}
        leadCounts={leadCounts}
        clickTotal={clickTotal}
        aiShare={aiShare}
      />

      <TrafficBreakdownGrid analytics={analytics} clickTotal={clickTotal} />

      <TopPagesCard topPages={analytics.topPages} />

      <RecentLeadsCard
        recentLeads={recentLeads}
        updatingId={updatingId}
        onStatusChange={(leadId, nextStatus) =>
          void handleStatusChange(leadId, nextStatus)
        }
      />
    </div>
  );
}
