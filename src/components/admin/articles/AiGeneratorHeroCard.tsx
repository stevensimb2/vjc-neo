"use client";

import { Loader2, Shuffle, Sparkles } from "lucide-react";
import { SEO_KEYWORDS } from "@/data/seo-keywords";

interface AiGeneratorHeroCardProps {
  groupedKeywords: Array<[string, typeof SEO_KEYWORDS]>;
  serviceAreaNames: string[];
  selectedKeywordId: string;
  onSelectKeywordPreset: (keywordId: string) => void;
  onRandomHighPriorityKeyword: () => void;
  seedKeyword: string;
  onSeedKeywordChange: (value: string) => void;
  targetArea: string;
  onTargetAreaChange: (value: string) => void;
  autoPublish: boolean;
  onAutoPublishChange: (checked: boolean) => void;
  generating: boolean;
  onGenerate: () => void;
}

export function AiGeneratorHeroCard({
  groupedKeywords,
  serviceAreaNames,
  selectedKeywordId,
  onSelectKeywordPreset,
  onRandomHighPriorityKeyword,
  seedKeyword,
  onSeedKeywordChange,
  targetArea,
  onTargetAreaChange,
  autoPublish,
  onAutoPublishChange,
  generating,
  onGenerate,
}: AiGeneratorHeroCardProps) {
  return (
    <section className="rounded-2xl border border-[#1B0D8E]/20 bg-gradient-to-br from-[#0F172A] via-[#15184F] to-[#1B0D8E] p-6 text-white shadow-lg">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#0EA5E9]">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold">
            Mode &ldquo;Auto-Fill All & Generate&rdquo;
          </h2>
          <p className="text-xs text-slate-300">
            Satu klik otomatis memilih topik CCTV/keamanan ber-intent tinggi,
            mengisi judul, slug, meta SEO, konten 1.200+ kata, dan FAQ JSON.
          </p>
        </div>
      </div>

      <div className="mb-3 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-9">
          <label
            htmlFor="ai-keyword-preset"
            className="mb-1 block text-[11px] font-semibold text-slate-200"
          >
            Pilih Preset Keyword SEO ({SEO_KEYWORDS.length} topik riset VJC)
          </label>
          <select
            id="ai-keyword-preset"
            value={selectedKeywordId}
            onChange={(e) => onSelectKeywordPreset(e.target.value)}
            className="w-full rounded-lg border border-white/20 bg-[#15184F] px-3 py-2 text-xs text-white outline-none focus:border-[#0EA5E9]"
          >
            <option value="">
              Auto-Pilih AI (Topik Prioritas Tinggi Belum Ditulis)
            </option>
            {groupedKeywords.map(([category, items]) => (
              <optgroup key={category} label={category}>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    [{item.priority.toUpperCase()}] {item.keyword}
                    {item.targetArea ? ` — ${item.targetArea}` : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-end md:col-span-3">
          <button
            type="button"
            onClick={onRandomHighPriorityKeyword}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Acak Keyword</span>
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-5">
          <label
            htmlFor="ai-seed-keyword"
            className="mb-1 block text-[11px] font-semibold text-slate-200"
          >
            Seed Keyword Kustom (opsional)
          </label>
          <input
            id="ai-seed-keyword"
            type="text"
            value={seedKeyword}
            onChange={(e) => onSeedKeywordChange(e.target.value)}
            placeholder="Kosongkan agar AI pilih otomatis..."
            className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 outline-none focus:border-[#0EA5E9] focus:bg-white/15"
          />
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="ai-target-area"
            className="mb-1 block text-[11px] font-semibold text-slate-200"
          >
            Target Area (opsional)
          </label>
          <input
            id="ai-target-area"
            type="text"
            list="vjc-service-areas"
            value={targetArea}
            onChange={(e) => onTargetAreaChange(e.target.value)}
            placeholder="Contoh: Tangerang"
            className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 outline-none focus:border-[#0EA5E9] focus:bg-white/15"
          />
          <datalist id="vjc-service-areas">
            {serviceAreaNames.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col justify-end md:col-span-4">
          <button
            type="button"
            onClick={onGenerate}
            disabled={generating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Menulis Artikel AI (30-90 dtk)...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Auto-Fill All & Generate</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={autoPublish}
            onChange={(e) => onAutoPublishChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[#10B981]"
          />
          <span>Langsung publikasikan (PUBLISHED) setelah selesai dibuat</span>
        </label>
        <span>
          Endpoint cron harian:{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#0EA5E9]">
            POST /api/admin/articles/auto-cron
          </code>
        </span>
      </div>
    </section>
  );
}
