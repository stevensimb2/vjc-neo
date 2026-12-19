"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Eye,
  FileCheck2,
  Globe,
  Loader2,
  MessageCircle,
  MousePointerClick,
  PhoneCall,
  Sparkles,
  Users,
} from "lucide-react";
import {
  formatWhatsAppHref,
  LEAD_STATUSES,
  type AggregatedAnalytics,
  type AnalyticsRange,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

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
  const clickItems = [
    {
      key: "whatsapp_click",
      label: "WhatsApp Click",
      value: analytics.clicks.whatsapp_click,
      barColor: "bg-[#10B981]",
      badgeColor: "bg-[#10B981]/10 text-[#065F46]",
      icon: MessageCircle,
    },
    {
      key: "phone_click",
      label: "Phone Click",
      value: analytics.clicks.phone_click,
      barColor: "bg-[#0EA5E9]",
      badgeColor: "bg-[#0EA5E9]/10 text-[#0369A1]",
      icon: PhoneCall,
    },
    {
      key: "form_submit",
      label: "Form Submit",
      value: analytics.clicks.form_submit,
      barColor: "bg-[#1B0D8E]",
      badgeColor: "bg-[#1B0D8E]/10 text-[#1B0D8E]",
      icon: FileCheck2,
    },
  ];

  const aiShare =
    analytics.totalVisits > 0
      ? Math.round((analytics.aiVisits / analytics.totalVisits) * 1000) / 10
      : 0;

  return (
    <div className="space-y-6">
      {/* Header & Range Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Ringkasan Analitik & Leads
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau kunjungan website, referrer AI, klik konversi, dan prospek masuk VJC.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleRangeChange(opt.value)}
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

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Kunjungan
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B0D8E]/10 text-[#1B0D8E]">
              <Eye className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">
            {analytics.totalVisits.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics.totalEvents.toLocaleString("id-ID")} total event tercatat
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Traffic dari AI Referrer
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0EA5E9]/10 text-[#0EA5E9]">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">
            {analytics.aiVisits.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {aiShare}% dari total kunjungan (ChatGPT, Perplexity, dll.)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Klik Konversi
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10B981]/10 text-[#10B981]">
              <MousePointerClick className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">
            {clickTotal.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            WA, telepon, dan submit formulir
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Customer Leads Masuk
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#0F172A]">
            {leadCounts.total.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs font-medium text-[#0369A1]">
            {leadCounts.NEW} lead baru (status NEW)
          </p>
        </div>
      </div>

      {/* Analytics Detail Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Click Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F172A]">Breakdown Klik</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribusi interaksi CTA konversi pengunjung
          </p>

          <div className="mt-5 space-y-4">
            {clickItems.map((item) => {
              const Icon = item.icon;
              const pct =
                clickTotal > 0 ? Math.round((item.value / clickTotal) * 100) : 0;
              return (
                <div key={item.key}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${item.badgeColor}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.label}</span>
                    </div>
                    <span className="font-semibold text-slate-700">
                      {item.value.toLocaleString("id-ID")} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${item.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top Traffic Sources */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                Top Sumber Traffic (Referrer & UTM)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Termasuk deteksi AI referrer seperti chatgpt.com & perplexity.ai
              </p>
            </div>
            {analytics.aiSources.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0EA5E9]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0369A1]">
                <Bot className="h-3.5 w-3.5" />
                {analytics.aiSources.length} sumber AI aktif
              </span>
            )}
          </div>

          {analytics.topSources.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
              <Globe className="mb-2 h-6 w-6 text-slate-300" />
              Belum ada data kunjungan pada periode ini.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {analytics.topSources.map((src) => (
                <div key={src.source} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-semibold text-[#0F172A]">
                        {src.source}
                      </span>
                      {src.isAiReferrer && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0EA5E9]/15 px-2 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                          <Sparkles className="h-2.5 w-2.5" />
                          AI Referrer
                        </span>
                      )}
                      {!src.isAiReferrer && src.category === "utm" && (
                        <span className="shrink-0 rounded-full bg-[#1B0D8E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1B0D8E]">
                          UTM
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 font-medium text-slate-600">
                      {src.count.toLocaleString("id-ID")} ({src.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        src.isAiReferrer ? "bg-[#0EA5E9]" : "bg-[#1B0D8E]"
                      }`}
                      style={{ width: `${Math.min(100, src.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Top Pages */}
      {analytics.topPages.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Halaman Paling Banyak Dikunjungi
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-semibold">Path Halaman</th>
                  <th className="pb-2 text-right font-semibold">Kunjungan</th>
                  <th className="pb-2 text-right font-semibold">Porsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.topPages.map((page) => (
                  <tr key={page.path}>
                    <td className="py-2.5 font-mono text-[#0F172A]">
                      {page.path}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-slate-700">
                      {page.visits.toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 text-right text-slate-500">
                      {page.percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Recent Incoming Leads */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Customer Lead Terbaru
            </h2>
            <p className="text-xs text-slate-500">
              Ubah status tindak lanjut langsung dari tabel (NEW, CONTACTED, SURVEY, CLOSED).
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
                              handleStatusChange(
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
    </div>
  );
}
