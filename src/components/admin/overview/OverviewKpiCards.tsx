"use client";

import { Eye, MousePointerClick, Sparkles, Users } from "lucide-react";
import type {
  AggregatedAnalytics,
  LeadStatusCounts,
} from "@/components/admin/analytics-utils";

interface OverviewKpiCardsProps {
  analytics: AggregatedAnalytics;
  leadCounts: LeadStatusCounts;
  clickTotal: number;
  aiShare: number;
}

export function OverviewKpiCards({
  analytics,
  leadCounts,
  clickTotal,
  aiShare,
}: OverviewKpiCardsProps) {
  return (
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
  );
}
