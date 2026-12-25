"use client";

import { Mail } from "lucide-react";
import { SecretInputField } from "@/components/admin/settings/SecretInputField";
import type {
  SecretFieldKey,
  SecretMeta,
  SettingsValues,
} from "@/components/admin/settings/types";

interface IntegrationsSettingsCardProps {
  values: SettingsValues;
  secretsMeta: Record<SecretFieldKey, SecretMeta>;
  secretInputs: Record<SecretFieldKey, string>;
  visibility: Record<SecretFieldKey, boolean>;
  clearList: SecretFieldKey[];
  onUpdateValue: <K extends keyof SettingsValues>(
    key: K,
    next: SettingsValues[K]
  ) => void;
  onUpdateSecret: (key: SecretFieldKey, next: string) => void;
  onToggleVisible: (key: SecretFieldKey) => void;
  onToggleClear: (key: SecretFieldKey) => void;
}

export function IntegrationsSettingsCard({
  values,
  secretsMeta,
  secretInputs,
  visibility,
  clearList,
  onUpdateValue,
  onUpdateSecret,
  onToggleVisible,
  onToggleClear,
}: IntegrationsSettingsCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10B981]/10 text-[#10B981]">
          <Mail className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Azure Communication Services & Integrasi
          </h2>
          <p className="text-xs text-slate-500">
            Pengiriman email outreach serta kunci Google Places API (opsional).
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <SecretInputField
            id="AZURE_CS_CONNECTION_STRING"
            label="Azure Communication Services Connection String"
            placeholder="endpoint=https://...;accesskey=..."
            meta={secretsMeta.AZURE_CS_CONNECTION_STRING}
            value={secretInputs.AZURE_CS_CONNECTION_STRING}
            visible={visibility.AZURE_CS_CONNECTION_STRING}
            pendingClear={clearList.includes("AZURE_CS_CONNECTION_STRING")}
            onChange={(val) =>
              onUpdateSecret("AZURE_CS_CONNECTION_STRING", val)
            }
            onToggleVisible={() =>
              onToggleVisible("AZURE_CS_CONNECTION_STRING")
            }
            onToggleClear={() => onToggleClear("AZURE_CS_CONNECTION_STRING")}
          />
        </div>

        <div>
          <label
            htmlFor="AZURE_SENDER_EMAIL"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Azure Sender Email
          </label>
          <input
            id="AZURE_SENDER_EMAIL"
            type="email"
            value={values.AZURE_SENDER_EMAIL}
            onChange={(e) => onUpdateValue("AZURE_SENDER_EMAIL", e.target.value)}
            placeholder="noreply@vensjayacomputindo.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
          />
        </div>

        <SecretInputField
          id="GOOGLE_PLACES_API_KEY"
          label="Google Places API Key"
          placeholder="AIza..."
          helperText="Digunakan oleh fitur Leads Finder untuk pencarian prospek B2B."
          meta={secretsMeta.GOOGLE_PLACES_API_KEY}
          value={secretInputs.GOOGLE_PLACES_API_KEY}
          visible={visibility.GOOGLE_PLACES_API_KEY}
          pendingClear={clearList.includes("GOOGLE_PLACES_API_KEY")}
          onChange={(val) => onUpdateSecret("GOOGLE_PLACES_API_KEY", val)}
          onToggleVisible={() => onToggleVisible("GOOGLE_PLACES_API_KEY")}
          onToggleClear={() => onToggleClear("GOOGLE_PLACES_API_KEY")}
        />
      </div>
    </section>
  );
}
