"use client";

import type { FormEvent } from "react";
import { Search } from "lucide-react";

export type ArticleStatusFilter = "ALL" | "PUBLISHED" | "DRAFT";

interface ArticlesFilterBarProps {
  statusFilter: ArticleStatusFilter;
  counts: { total: number; published: number; draft: number };
  searchInput: string;
  loadingList: boolean;
  onFilterTab: (nextStatus: ArticleStatusFilter) => void;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function ArticlesFilterBar({
  statusFilter,
  counts,
  searchInput,
  loadingList,
  onFilterTab,
  onSearchInputChange,
  onSearchSubmit,
}: ArticlesFilterBarProps) {
  const tabs: ReadonlyArray<{
    value: ArticleStatusFilter;
    label: string;
    count: number;
  }> = [
    { value: "ALL", label: "Semua", count: counts.total },
    { value: "PUBLISHED", label: "Published", count: counts.published },
    { value: "DRAFT", label: "Draft", count: counts.draft },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onFilterTab(tab.value)}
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

      <form onSubmit={onSearchSubmit} className="flex w-full gap-2 lg:w-80">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Cari judul, slug, area..."
            className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>
        <button
          type="submit"
          disabled={loadingList}
          className="rounded-lg bg-[#1B0D8E] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#160A75] disabled:opacity-60"
        >
          {loadingList ? "..." : "Cari"}
        </button>
      </form>
    </div>
  );
}
