"use client";

import { Building2 } from "lucide-react";
import type { SettingsValues } from "@/components/admin/settings/types";

interface BusinessContactCardProps {
  values: SettingsValues;
  onUpdateValue: <K extends keyof SettingsValues>(
    key: K,
    next: SettingsValues[K]
  ) => void;
}

export function BusinessContactCard({
  values,
  onUpdateValue,
}: BusinessContactCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Informasi Kontak Vens Jaya Computindo
          </h2>
          <p className="text-xs text-slate-500">
            Identitas bisnis & nomor WhatsApp default untuk konten AI dan CTA.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="BUSINESS_NAME"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nama Bisnis
          </label>
          <input
            id="BUSINESS_NAME"
            type="text"
            value={values.BUSINESS_NAME}
            onChange={(e) => onUpdateValue("BUSINESS_NAME", e.target.value)}
            placeholder="Vens Jaya Computindo"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>

        <div>
          <label
            htmlFor="BUSINESS_PHONE"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nomor Telepon Tampil
          </label>
          <input
            id="BUSINESS_PHONE"
            type="text"
            value={values.BUSINESS_PHONE}
            onChange={(e) => onUpdateValue("BUSINESS_PHONE", e.target.value)}
            placeholder="+62 851 7303 8819"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>

        <div>
          <label
            htmlFor="BUSINESS_WHATSAPP"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nomor WhatsApp (Format Internasional)
          </label>
          <input
            id="BUSINESS_WHATSAPP"
            type="text"
            value={values.BUSINESS_WHATSAPP}
            onChange={(e) => onUpdateValue("BUSINESS_WHATSAPP", e.target.value)}
            placeholder="6285173038819"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>

        <div>
          <label
            htmlFor="BUSINESS_ADDRESS"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Alamat Kantor / Workshop
          </label>
          <input
            id="BUSINESS_ADDRESS"
            type="text"
            value={values.BUSINESS_ADDRESS}
            onChange={(e) => onUpdateValue("BUSINESS_ADDRESS", e.target.value)}
            placeholder="Jl. Contoh No. 123, Jabodetabek"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>
      </div>
    </section>
  );
}
