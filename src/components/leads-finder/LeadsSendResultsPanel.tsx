"use client";

import { X } from "lucide-react";

export interface BannerNotice {
  type: "success" | "error" | "info";
  message: string;
}

export interface SendResultItem {
  leadId: string;
  businessName: string;
  email: string | null;
  status: "SENT" | "FAILED" | "SKIPPED";
  error?: string;
}

interface LeadsSendResultsPanelProps {
  notice: BannerNotice | null;
  onDismissNotice: () => void;
  lastSendResults: SendResultItem[];
  onDismissResults: () => void;
}

export function LeadsSendResultsPanel({
  notice,
  onDismissNotice,
  lastSendResults,
  onDismissResults,
}: LeadsSendResultsPanelProps) {
  return (
    <>
      {notice && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          <p className="font-medium">{notice.message}</p>
          <button
            type="button"
            onClick={onDismissNotice}
            className="rounded p-0.5 opacity-70 hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {lastSendResults.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Ringkasan Pengiriman Terakhir
            </h3>
            <button
              type="button"
              onClick={onDismissResults}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              Tutup
            </button>
          </div>
          <ul className="max-h-40 space-y-1.5 overflow-y-auto text-xs">
            {lastSendResults.map((item) => (
              <li
                key={item.leadId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5"
              >
                <span className="font-medium text-[#0F172A]">
                  {item.businessName}{" "}
                  <span className="font-normal text-slate-500">
                    ({item.email || "tanpa email"})
                  </span>
                </span>
                <span
                  className={
                    item.status === "SENT"
                      ? "font-semibold text-emerald-700"
                      : item.status === "FAILED"
                        ? "font-semibold text-rose-700"
                        : "font-semibold text-amber-700"
                  }
                >
                  {item.status}
                  {item.error ? ` — ${item.error}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
