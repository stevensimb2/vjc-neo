"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type {
  LeadsSummaryStats,
  OutreachConfigStatus,
} from "@/lib/outreach-utils";

interface LeadsKpiCardsProps {
  stats: LeadsSummaryStats;
  config: OutreachConfigStatus;
}

export function LeadsKpiCards({ stats, config }: LeadsKpiCardsProps) {
  return (
    <>
      {!config.azureConfigured && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                Azure Communication Services belum dikonfigurasi
              </p>
              <p className="text-xs text-amber-800">
                Isi <code className="font-mono">AZURE_CS_CONNECTION_STRING</code>{" "}
                dan <code className="font-mono">AZURE_SENDER_EMAIL</code> di
                halaman Settings untuk mengaktifkan pengiriman email.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            Buka Settings
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Leads</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Ada Email Valid</p>
          <p className="mt-1 text-2xl font-bold text-[#0EA5E9]">
            {stats.withEmail}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Terkirim</p>
          <p className="mt-1 text-2xl font-bold text-[#10B981]">{stats.sent}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Gagal</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{stats.failed}</p>
        </div>
      </div>
    </>
  );
}
