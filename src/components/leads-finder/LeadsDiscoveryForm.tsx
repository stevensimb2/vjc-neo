"use client";

import { Loader2, Search } from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  JABODETABEK_AREAS,
  type BusinessCategory,
  type JabodetabekArea,
  type SearchProvider,
} from "@/lib/outreach-utils";

interface LeadsDiscoveryFormProps {
  selectedArea: JabodetabekArea;
  onAreaChange: (area: JabodetabekArea) => void;
  selectedCategory: BusinessCategory;
  onCategoryChange: (category: BusinessCategory) => void;
  provider: SearchProvider;
  onProviderChange: (provider: SearchProvider) => void;
  googlePlacesConfigured: boolean;
  limit: number;
  onLimitChange: (limit: number) => void;
  isSearching: boolean;
  onSearch: () => void;
}

export function LeadsDiscoveryForm({
  selectedArea,
  onAreaChange,
  selectedCategory,
  onCategoryChange,
  provider,
  onProviderChange,
  googlePlacesConfigured,
  limit,
  onLimitChange,
  isSearching,
  onSearch,
}: LeadsDiscoveryFormProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0EA5E9]/10 text-[#0EA5E9]">
          <Search className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#0F172A]">
            Pencarian Bisnis Jabodetabek
          </h2>
          <p className="text-xs text-slate-500">
            Hasil otomatis dideduplikasi berdasarkan nama bisnis &amp; kota lalu
            disimpan ke database OutreachLead.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <div>
          <label
            htmlFor="finder-area"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Area Jabodetabek
          </label>
          <select
            id="finder-area"
            value={selectedArea}
            onChange={(e) => onAreaChange(e.target.value as JabodetabekArea)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
          >
            {JABODETABEK_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-category"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Kategori Bisnis
          </label>
          <select
            id="finder-category"
            value={selectedCategory}
            onChange={(e) =>
              onCategoryChange(e.target.value as BusinessCategory)
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
          >
            {BUSINESS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-provider"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Sumber Data
          </label>
          <select
            id="finder-provider"
            value={provider}
            onChange={(e) => onProviderChange(e.target.value as SearchProvider)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
          >
            <option value="osm">OpenStreetMap Overpass (Gratis)</option>
            <option value="google" disabled={!googlePlacesConfigured}>
              Google Places API{" "}
              {googlePlacesConfigured ? "(Aktif)" : "(Belum diset)"}
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-limit"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Maks. Hasil
          </label>
          <select
            id="finder-limit"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
          >
            <option value={20}>20 bisnis</option>
            <option value={40}>40 bisnis</option>
            <option value={60}>60 bisnis</option>
            <option value={80}>80 bisnis</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onSearch}
            disabled={isSearching}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B0D8E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#150A6E] disabled:opacity-60"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mencari...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Cari Bisnis Jabodetabek
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
