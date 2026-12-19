import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAllSettings, maskSecretValue } from "@/lib/settings";
import SettingsForm, {
  type SecretFieldKey,
  type SecretMeta,
  type SettingsValues,
} from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Sistem",
};

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const all = await getAllSettings();

  const initialValues: SettingsValues = {
    FREELLM_BASE_URL: all.FREELLM_BASE_URL || "",
    FREELLM_MODEL: all.FREELLM_MODEL?.trim() || "auto",
    TELEGRAM_CHAT_ID: all.TELEGRAM_CHAT_ID || "",
    AZURE_SENDER_EMAIL: all.AZURE_SENDER_EMAIL || "",
    BUSINESS_NAME: all.BUSINESS_NAME || "Vens Jaya Computindo",
    BUSINESS_PHONE: all.BUSINESS_PHONE || "+62 851 7303 8819",
    BUSINESS_WHATSAPP: all.BUSINESS_WHATSAPP || "6285173038819",
    BUSINESS_ADDRESS: all.BUSINESS_ADDRESS || "",
  };

  const initialSecrets: Record<SecretFieldKey, SecretMeta> = {
    FREELLM_API_KEY: maskSecretValue(all.FREELLM_API_KEY || ""),
    TELEGRAM_BOT_TOKEN: maskSecretValue(all.TELEGRAM_BOT_TOKEN || ""),
    AZURE_CS_CONNECTION_STRING: maskSecretValue(
      all.AZURE_CS_CONNECTION_STRING || ""
    ),
    GOOGLE_PLACES_API_KEY: maskSecretValue(all.GOOGLE_PLACES_API_KEY || ""),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Pengaturan Sistem & Integrasi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Konfigurasi AI Writer (FreeLLMAPI), notifikasi Telegram, Azure Email, dan informasi kontak Vens Jaya Computindo. Semua kunci rahasia dienkripsi AES-256-GCM dan disamarkan di antarmuka.
        </p>
      </div>

      <SettingsForm
        initialValues={initialValues}
        initialSecrets={initialSecrets}
      />
    </div>
  );
}
