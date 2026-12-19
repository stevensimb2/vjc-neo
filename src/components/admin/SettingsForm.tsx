"use client";

import { useState, type FormEvent } from "react";
import {
  Bot,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Save,
  Send,
  Shield,
  Trash2,
  AlertCircle,
} from "lucide-react";

export interface SettingsValues {
  FREELLM_BASE_URL: string;
  FREELLM_MODEL: string;
  TELEGRAM_CHAT_ID: string;
  AZURE_SENDER_EMAIL: string;
  BUSINESS_NAME: string;
  BUSINESS_PHONE: string;
  BUSINESS_WHATSAPP: string;
  BUSINESS_ADDRESS: string;
}

export type SecretFieldKey =
  | "FREELLM_API_KEY"
  | "TELEGRAM_BOT_TOKEN"
  | "AZURE_CS_CONNECTION_STRING"
  | "GOOGLE_PLACES_API_KEY";

export interface SecretMeta {
  hasValue: boolean;
  maskedPreview: string;
}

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

function SecretInputField({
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

      {/* Card 1: FreeLLMAPI */}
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
              onChange={(e) => updateValue("FREELLM_BASE_URL", e.target.value)}
              placeholder="https://api.example.com/v1"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>

          <SecretInputField
            id="FREELLM_API_KEY"
            label="FreeLLMAPI API Key"
            placeholder="sk-..."
            meta={secretsMeta.FREELLM_API_KEY}
            value={secretInputs.FREELLM_API_KEY}
            visible={visibility.FREELLM_API_KEY}
            pendingClear={clearList.includes("FREELLM_API_KEY")}
            onChange={(val) => updateSecret("FREELLM_API_KEY", val)}
            onToggleVisible={() =>
              setVisibility((p) => ({
                ...p,
                FREELLM_API_KEY: !p.FREELLM_API_KEY,
              }))
            }
            onToggleClear={() => toggleClearSecret("FREELLM_API_KEY")}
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
              onChange={(e) => updateValue("FREELLM_MODEL", e.target.value)}
              placeholder="auto"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Default: <code className="font-mono text-[#1B0D8E]">auto</code>
            </p>
          </div>
        </div>
      </section>

      {/* Card 2: Telegram */}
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
            onClick={handleTestTelegram}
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
            meta={secretsMeta.TELEGRAM_BOT_TOKEN}
            value={secretInputs.TELEGRAM_BOT_TOKEN}
            visible={visibility.TELEGRAM_BOT_TOKEN}
            pendingClear={clearList.includes("TELEGRAM_BOT_TOKEN")}
            onChange={(val) => updateSecret("TELEGRAM_BOT_TOKEN", val)}
            onToggleVisible={() =>
              setVisibility((p) => ({
                ...p,
                TELEGRAM_BOT_TOKEN: !p.TELEGRAM_BOT_TOKEN,
              }))
            }
            onToggleClear={() => toggleClearSecret("TELEGRAM_BOT_TOKEN")}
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
              onChange={(e) => updateValue("TELEGRAM_CHAT_ID", e.target.value)}
              placeholder="-1001234567890 atau 987654321"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>
        </div>
      </section>

      {/* Card 3: Azure CS & Integrations */}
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
              onChange={(val) => updateSecret("AZURE_CS_CONNECTION_STRING", val)}
              onToggleVisible={() =>
                setVisibility((p) => ({
                  ...p,
                  AZURE_CS_CONNECTION_STRING: !p.AZURE_CS_CONNECTION_STRING,
                }))
              }
              onToggleClear={() => toggleClearSecret("AZURE_CS_CONNECTION_STRING")}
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
              onChange={(e) => updateValue("AZURE_SENDER_EMAIL", e.target.value)}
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
            onChange={(val) => updateSecret("GOOGLE_PLACES_API_KEY", val)}
            onToggleVisible={() =>
              setVisibility((p) => ({
                ...p,
                GOOGLE_PLACES_API_KEY: !p.GOOGLE_PLACES_API_KEY,
              }))
            }
            onToggleClear={() => toggleClearSecret("GOOGLE_PLACES_API_KEY")}
          />
        </div>
      </section>

      {/* Card 4: Contact Info */}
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
              onChange={(e) => updateValue("BUSINESS_NAME", e.target.value)}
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
              onChange={(e) => updateValue("BUSINESS_PHONE", e.target.value)}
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
              onChange={(e) => updateValue("BUSINESS_WHATSAPP", e.target.value)}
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
              onChange={(e) => updateValue("BUSINESS_ADDRESS", e.target.value)}
              placeholder="Jl. Contoh No. 123, Jabodetabek"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none transition focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>
        </div>
      </section>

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
