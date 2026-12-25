"use client";

import { Bot } from "lucide-react";
import { SecretInputField } from "@/components/admin/settings/SecretInputField";
import type {
  SecretFieldKey,
  SecretMeta,
  SettingsValues,
} from "@/components/admin/settings/types";

interface FreeLlmSettingsCardProps {
  values: SettingsValues;
  apiKeyMeta: SecretMeta;
  apiKeyValue: string;
  apiKeyVisible: boolean;
  apiKeyPendingClear: boolean;
  onUpdateValue: <K extends keyof SettingsValues>(
    key: K,
    next: SettingsValues[K]
  ) => void;
  onUpdateSecret: (key: SecretFieldKey, next: string) => void;
  onToggleVisible: (key: SecretFieldKey) => void;
  onToggleClear: (key: SecretFieldKey) => void;
}

export function FreeLlmSettingsCard({
  values,
  apiKeyMeta,
  apiKeyValue,
  apiKeyVisible,
  apiKeyPendingClear,
  onUpdateValue,
  onUpdateSecret,
  onToggleVisible,
  onToggleClear,
}: FreeLlmSettingsCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B0D8E]/10 text-[#1B0D8E]">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            FreeLLMAPI (AI Article Generator)
          </h2>
          <p className="text-xs text-slate-500">
            Kompatibel dengan endpoint OpenAI (`BASE_URL/chat/completions`).
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor="FREELLM_BASE_URL"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            FreeLLMAPI Base URL
          </label>
          <input
            id="FREELLM_BASE_URL"
            type="url"
            value={values.FREELLM_BASE_URL}
            onChange={(e) => onUpdateValue("FREELLM_BASE_URL", e.target.value)}
            placeholder="https://api.example.com/v1"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>

        <SecretInputField
          id="FREELLM_API_KEY"
          label="FreeLLMAPI API Key"
          placeholder="sk-..."
          meta={apiKeyMeta}
          value={apiKeyValue}
          visible={apiKeyVisible}
          pendingClear={apiKeyPendingClear}
          onChange={(val) => onUpdateSecret("FREELLM_API_KEY", val)}
          onToggleVisible={() => onToggleVisible("FREELLM_API_KEY")}
          onToggleClear={() => onToggleClear("FREELLM_API_KEY")}
        />

        <div>
          <label
            htmlFor="FREELLM_MODEL"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nama Model AI
          </label>
          <input
            id="FREELLM_MODEL"
            type="text"
            value={values.FREELLM_MODEL}
            onChange={(e) => onUpdateValue("FREELLM_MODEL", e.target.value)}
            placeholder="auto"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Default: <code className="font-mono text-[#1B0D8E]">auto</code>
          </p>
        </div>
      </div>
    </section>
  );
}
