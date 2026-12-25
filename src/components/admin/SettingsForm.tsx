"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { BusinessContactCard } from "@/components/admin/settings/BusinessContactCard";
import { FreeLlmSettingsCard } from "@/components/admin/settings/FreeLlmSettingsCard";
import { IntegrationsSettingsCard } from "@/components/admin/settings/IntegrationsSettingsCard";
import { TelegramSettingsCard } from "@/components/admin/settings/TelegramSettingsCard";
import type {
  SecretFieldKey,
  SecretMeta,
  SettingsValues,
} from "@/components/admin/settings/types";

export type { SecretFieldKey, SecretMeta, SettingsValues };

interface SettingsFormProps {
  initialValues: SettingsValues;
  initialSecrets: Record<SecretFieldKey, SecretMeta>;
}

const EMPTY_SECRET_INPUTS: Record<SecretFieldKey, string> = {
  FREELLM_API_KEY: "",
  TELEGRAM_BOT_TOKEN: "",
  AZURE_CS_CONNECTION_STRING: "",
  GOOGLE_PLACES_API_KEY: "",
};

const EMPTY_VISIBILITY: Record<SecretFieldKey, boolean> = {
  FREELLM_API_KEY: false,
  TELEGRAM_BOT_TOKEN: false,
  AZURE_CS_CONNECTION_STRING: false,
  GOOGLE_PLACES_API_KEY: false,
};

export default function SettingsForm({
  initialValues,
  initialSecrets,
}: SettingsFormProps) {
  const [values, setValues] = useState<SettingsValues>(initialValues);
  const [secretsMeta, setSecretsMeta] =
    useState<Record<SecretFieldKey, SecretMeta>>(initialSecrets);
  const [secretInputs, setSecretInputs] =
    useState<Record<SecretFieldKey, string>>(EMPTY_SECRET_INPUTS);
  const [visibility, setVisibility] =
    useState<Record<SecretFieldKey, boolean>>(EMPTY_VISIBILITY);
  const [clearList, setClearList] = useState<SecretFieldKey[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [testingTelegram, setTestingTelegram] = useState(false);
  const [telegramNotice, setTelegramNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function updateValue<K extends keyof SettingsValues>(
    key: K,
    next: SettingsValues[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: next }));
  }

  function updateSecret(key: SecretFieldKey, next: string) {
    setSecretInputs((prev) => ({ ...prev, [key]: next }));
    if (next.trim().length > 0 && clearList.includes(key)) {
      setClearList((prev) => prev.filter((item) => item !== key));
    }
  }

  function toggleVisible(key: SecretFieldKey) {
    setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleClearSecret(key: SecretFieldKey) {
    setClearList((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveNotice(null);

    try {
      const secretsToSend: Partial<Record<SecretFieldKey, string>> = {};
      (Object.keys(secretInputs) as SecretFieldKey[]).forEach((key) => {
        if (secretInputs[key].trim().length > 0) {
          secretsToSend[key] = secretInputs[key].trim();
        }
      });

      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          values: {
            ...values,
            FREELLM_MODEL: values.FREELLM_MODEL.trim() || "auto",
          },
          secrets: secretsToSend,
          clearSecrets: clearList,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        values?: SettingsValues;
        secrets?: Record<SecretFieldKey, SecretMeta>;
      };

      if (!response.ok || !data.ok) {
        setSaveNotice({
          type: "error",
          text: data.error || "Gagal menyimpan pengaturan.",
        });
        return;
      }

      if (data.values) setValues(data.values);
      if (data.secrets) setSecretsMeta(data.secrets);
      setSecretInputs(EMPTY_SECRET_INPUTS);
      setClearList([]);
      setVisibility(EMPTY_VISIBILITY);
      setSaveNotice({
        type: "success",
        text: "Pengaturan berhasil disimpan. Semua secret dienkripsi AES-256-GCM.",
      });
    } catch {
      setSaveNotice({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menyimpan pengaturan.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTestTelegram() {
    setTestingTelegram(true);
    setTelegramNotice(null);
    try {
      const response = await fetch("/api/admin/settings/test-telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setTelegramNotice({
          type: "error",
          text:
            data.error ||
            "Gagal mengirim pesan tes Telegram. Simpan token & chat ID terlebih dahulu.",
        });
        return;
      }

      setTelegramNotice({
        type: "success",
        text: "Pesan tes berhasil dikirim ke Telegram! Periksa grup/chat bot Anda.",
      });
    } catch {
      setTelegramNotice({
        type: "error",
        text: "Gagal menghubungi server untuk tes Telegram.",
      });
    } finally {
      setTestingTelegram(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {saveNotice && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            saveNotice.type === "success"
              ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#0F172A]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {saveNotice.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{saveNotice.text}</span>
        </div>
      )}

      <FreeLlmSettingsCard
        values={values}
        apiKeyMeta={secretsMeta.FREELLM_API_KEY}
        apiKeyValue={secretInputs.FREELLM_API_KEY}
        apiKeyVisible={visibility.FREELLM_API_KEY}
        apiKeyPendingClear={clearList.includes("FREELLM_API_KEY")}
        onUpdateValue={updateValue}
        onUpdateSecret={updateSecret}
        onToggleVisible={toggleVisible}
        onToggleClear={toggleClearSecret}
      />

      <TelegramSettingsCard
        values={values}
        botTokenMeta={secretsMeta.TELEGRAM_BOT_TOKEN}
        botTokenValue={secretInputs.TELEGRAM_BOT_TOKEN}
        botTokenVisible={visibility.TELEGRAM_BOT_TOKEN}
        botTokenPendingClear={clearList.includes("TELEGRAM_BOT_TOKEN")}
        testingTelegram={testingTelegram}
        telegramNotice={telegramNotice}
        onUpdateValue={updateValue}
        onUpdateSecret={updateSecret}
        onToggleVisible={toggleVisible}
        onToggleClear={toggleClearSecret}
        onTestTelegram={() => void handleTestTelegram()}
      />

      <IntegrationsSettingsCard
        values={values}
        secretsMeta={secretsMeta}
        secretInputs={secretInputs}
        visibility={visibility}
        clearList={clearList}
        onUpdateValue={updateValue}
        onUpdateSecret={updateSecret}
        onToggleVisible={toggleVisible}
        onToggleClear={toggleClearSecret}
      />

      <BusinessContactCard values={values} onUpdateValue={updateValue} />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1B0D8E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#160A75] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
        </button>
      </div>
    </form>
  );
}
