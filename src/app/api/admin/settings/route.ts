import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  getAllSettings,
  maskSecretValue,
  setSetting,
  type SettingKey,
} from "@/lib/settings";
import { validateExternalBaseUrl } from "@/lib/url-safety";
import { isValidEmailAddress } from "@/components/leads-finder/constants";

const NON_SECRET_KEYS = [
  "FREELLM_BASE_URL",
  "FREELLM_MODEL",
  "TELEGRAM_CHAT_ID",
  "AZURE_SENDER_EMAIL",
  "BUSINESS_NAME",
  "BUSINESS_PHONE",
  "BUSINESS_WHATSAPP",
  "BUSINESS_ADDRESS",
] as const;

const SECRET_KEYS = [
  "FREELLM_API_KEY",
  "TELEGRAM_BOT_TOKEN",
  "AZURE_CS_CONNECTION_STRING",
  "GOOGLE_PLACES_API_KEY",
] as const;

type NonSecretKey = (typeof NON_SECRET_KEYS)[number];
type SecretKey = (typeof SECRET_KEYS)[number];

const updateSettingsSchema = z.object({
  values: z
    .object({
      FREELLM_BASE_URL: z.string().max(500).optional(),
      FREELLM_MODEL: z.string().max(150).optional(),
      TELEGRAM_CHAT_ID: z.string().max(120).optional(),
      AZURE_SENDER_EMAIL: z.string().max(200).optional(),
      BUSINESS_NAME: z.string().max(200).optional(),
      BUSINESS_PHONE: z.string().max(60).optional(),
      BUSINESS_WHATSAPP: z.string().max(40).optional(),
      BUSINESS_ADDRESS: z.string().max(500).optional(),
    })
    .optional(),
  secrets: z
    .object({
      FREELLM_API_KEY: z.string().max(1000).optional(),
      TELEGRAM_BOT_TOKEN: z.string().max(500).optional(),
      AZURE_CS_CONNECTION_STRING: z.string().max(2000).optional(),
      GOOGLE_PLACES_API_KEY: z.string().max(500).optional(),
    })
    .optional(),
  clearSecrets: z.array(z.enum(SECRET_KEYS)).optional(),
});

async function buildMaskedPayload() {
  const all = await getAllSettings();

  const values = {} as Record<NonSecretKey, string>;
  for (const key of NON_SECRET_KEYS) {
    values[key] = all[key] ?? "";
  }
  if (!values.FREELLM_MODEL.trim()) {
    values.FREELLM_MODEL = "auto";
  }

  const secrets = {} as Record<
    SecretKey,
    { hasValue: boolean; maskedPreview: string }
  >;
  for (const key of SECRET_KEYS) {
    secrets[key] = maskSecretValue(all[key] ?? "");
  }

  return { values, secrets };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await buildMaskedPayload();
    return NextResponse.json(payload);
  } catch (error) {
    console.error("[admin/settings GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaturan tidak valid." },
        { status: 400 }
      );
    }

    const { values, secrets, clearSecrets } = parsed.data;

    if (values?.FREELLM_BASE_URL && values.FREELLM_BASE_URL.trim().length > 0) {
      try {
        validateExternalBaseUrl(values.FREELLM_BASE_URL);
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? `FREELLM_BASE_URL tidak valid: ${err.message}`
                : "FREELLM_BASE_URL tidak valid.",
          },
          { status: 400 }
        );
      }
    }

    if (values?.AZURE_SENDER_EMAIL && values.AZURE_SENDER_EMAIL.trim().length > 0) {
      if (!isValidEmailAddress(values.AZURE_SENDER_EMAIL.trim())) {
        return NextResponse.json(
          { error: "Format AZURE_SENDER_EMAIL tidak valid." },
          { status: 400 }
        );
      }
    }

    if (values) {
      for (const key of NON_SECRET_KEYS) {
        const incoming = values[key];
        if (typeof incoming === "string") {
          let trimmed = incoming.trim();
          if (key === "FREELLM_MODEL" && !trimmed) {
            trimmed = "auto";
          }
          await setSetting(key as SettingKey, trimmed, { isSecret: false });
        }
      }
    }

    if (clearSecrets && clearSecrets.length > 0) {
      for (const key of clearSecrets) {
        await setSetting(key as SettingKey, "", { isSecret: true });
      }
    }

    if (secrets) {
      for (const key of SECRET_KEYS) {
        const incoming = secrets[key];
        if (typeof incoming === "string" && incoming.trim().length > 0) {
          await setSetting(key as SettingKey, incoming.trim(), { isSecret: true });
        }
      }
    }

    const refreshed = await buildMaskedPayload();
    return NextResponse.json({
      ok: true,
      ...refreshed,
    });
  } catch (error) {
    console.error(
      "[admin/settings PUT] Error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan ke database." },
      { status: 500 }
    );
  }
}
