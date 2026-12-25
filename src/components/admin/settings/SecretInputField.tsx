"use client";

import { Eye, EyeOff, Shield, Trash2 } from "lucide-react";
import type {
  SecretFieldKey,
  SecretMeta,
} from "@/components/admin/settings/types";

interface SecretInputFieldProps {
  id: SecretFieldKey;
  label: string;
  placeholder: string;
  helperText?: string;
  meta: SecretMeta;
  value: string;
  visible: boolean;
  pendingClear: boolean;
  onChange: (value: string) => void;
  onToggleVisible: () => void;
  onToggleClear: () => void;
}

export function SecretInputField({
  id,
  label,
  placeholder,
  helperText,
  meta,
  value,
  visible,
  pendingClear,
  onChange,
  onToggleVisible,
  onToggleClear,
}: SecretInputFieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {meta.hasValue && !pendingClear ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/10 px-2 py-0.5 text-[11px] font-medium text-[#10B981]">
              <Shield className="h-3 w-3" />
              Tersimpan ({meta.maskedPreview})
            </span>
          ) : pendingClear ? (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
              Akan dihapus saat simpan
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              Belum diatur
            </span>
          )}
          {meta.hasValue && (
            <button
              type="button"
              onClick={onToggleClear}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600"
            >
              <Trash2 className="h-3 w-3" />
              <span>{pendingClear ? "Batal" : "Hapus"}</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          disabled={pendingClear}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            meta.hasValue && !pendingClear
              ? "Kosongkan jika tidak ingin mengubah secret tersimpan"
              : placeholder
          }
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15 disabled:bg-slate-100 disabled:text-slate-400"
        />
        <button
          type="button"
          onClick={onToggleVisible}
          aria-label={visible ? "Sembunyikan nilai" : "Tampilkan nilai"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {helperText && (
        <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
