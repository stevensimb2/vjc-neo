"use client";

import {
  Bot,
  FileCheck2,
  Globe,
  MessageCircle,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import type { AggregatedAnalytics } from "@/components/admin/analytics-utils";

interface TrafficBreakdownGridProps {
  analytics: AggregatedAnalytics;
  clickTotal: number;
}

export function TrafficBreakdownGrid({
  analytics,
  clickTotal,
}: TrafficBreakdownGridProps) {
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

  return (
    <div className="grid gap-6 lg:grid-cols-3">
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
  );
}
