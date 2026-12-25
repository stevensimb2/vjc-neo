"use client";

import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { SecretInputField } from "@/components/admin/settings/SecretInputField";
import type {
  SecretFieldKey,
  SecretMeta,
  SettingsValues,
} from "@/components/admin/settings/types";

interface TelegramSettingsCardProps {
  values: SettingsValues;
  botTokenMeta: SecretMeta;
  botTokenValue: string;
  botTokenVisible: boolean;
  botTokenPendingClear: boolean;
  testingTelegram: boolean;
  telegramNotice: { type: "success" | "error"; text: string } | null;
  onUpdateValue: <K extends keyof SettingsValues>(
    key: K,
    next: SettingsValues[K]
  ) => void;
  onUpdateSecret: (key: SecretFieldKey, next: string) => void;
  onToggleVisible: (key: SecretFieldKey) => void;
  onToggleClear: (key: SecretFieldKey) => void;
  onTestTelegram: () => void;
}

export function TelegramSettingsCard({
  values,
  botTokenMeta,
  botTokenValue,
  botTokenVisible,
  botTokenPendingClear,
  testingTelegram,
  telegramNotice,
  onUpdateValue,
  onUpdateSecret,
  onToggleVisible,
  onToggleClear,
  onTestTelegram,
}: TelegramSettingsCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0EA5E9]/10 text-[#0EA5E9]">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Notifikasi Telegram
            </h2>
            <p className="text-xs text-slate-500">
              Terima pemberitahuan instan setiap ada lead baru dari website VJC.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onTestTelegram}
          disabled={testingTelegram}
          className="inline-flex items-center gap-2 rounded-lg border border-[#0EA5E9] bg-[#0EA5E9]/10 px-3.5 py-2 text-xs font-semibold text-[#0369A1] transition hover:bg-[#0EA5E9] hover:text-white disabled:opacity-60"
        >
          {testingTelegram ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>Test Kirim Telegram</span>
        </button>
      </div>

      {telegramNotice && (
        <div
          role="status"
          className={`mb-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
            telegramNotice.type === "success"
              ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#065F46]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {telegramNotice.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
          )}
          <span>{telegramNotice.text}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <SecretInputField
          id="TELEGRAM_BOT_TOKEN"
          label="Telegram Bot Token"
          placeholder="123456789:AAH..."
          helperText="Simpan pengaturan dulu sebelum menekan tombol Test Kirim Telegram."
          meta={botTokenMeta}
          value={botTokenValue}
          visible={botTokenVisible}
          pendingClear={botTokenPendingClear}
          onChange={(val) => onUpdateSecret("TELEGRAM_BOT_TOKEN", val)}
          onToggleVisible={() => onToggleVisible("TELEGRAM_BOT_TOKEN")}
          onToggleClear={() => onToggleClear("TELEGRAM_BOT_TOKEN")}
        />

        <div>
          <label
            htmlFor="TELEGRAM_CHAT_ID"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Telegram Chat ID
          </label>
          <input
            id="TELEGRAM_CHAT_ID"
            type="text"
            value={values.TELEGRAM_CHAT_ID}
            onChange={(e) => onUpdateValue("TELEGRAM_CHAT_ID", e.target.value)}
            placeholder="-1001234567890 atau 987654321"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>
      </div>
    </section>
  );
}
