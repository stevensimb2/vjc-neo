import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export type SettingKey =
  | "FREELLM_BASE_URL"
  | "FREELLM_API_KEY"
  | "FREELLM_MODEL"
  | "TELEGRAM_BOT_TOKEN"
  | "TELEGRAM_CHAT_ID"
  | "AZURE_CS_CONNECTION_STRING"
  | "AZURE_SENDER_EMAIL"
  | "GOOGLE_PLACES_API_KEY"
  | "BUSINESS_NAME"
  | "BUSINESS_PHONE"
  | "BUSINESS_WHATSAPP"
  | "BUSINESS_ADDRESS";

export const SECRET_SETTING_KEYS: ReadonlySet<SettingKey> = new Set<SettingKey>([
  "FREELLM_API_KEY",
  "TELEGRAM_BOT_TOKEN",
  "AZURE_CS_CONNECTION_STRING",
  "GOOGLE_PLACES_API_KEY",
]);

export const DEFAULT_SETTINGS: Record<SettingKey, string> = {
  FREELLM_BASE_URL: "",
  FREELLM_API_KEY: "",
  FREELLM_MODEL: "",
  TELEGRAM_BOT_TOKEN: "",
  TELEGRAM_CHAT_ID: "",
  AZURE_CS_CONNECTION_STRING: "",
  AZURE_SENDER_EMAIL: "",
  GOOGLE_PLACES_API_KEY: "",
  BUSINESS_NAME: "Vens Jaya Computindo",
  BUSINESS_PHONE: "+62 851 7303 8819",
  BUSINESS_WHATSAPP: "6285173038819",
  BUSINESS_ADDRESS: "",
};

const ALL_SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingKey[];
const ENCRYPTION_PREFIX = "enc:v1:";

function deriveEncryptionKey(): Buffer {
  const rawKey = process.env.ENCRYPTION_KEY;
  if (!rawKey || rawKey.trim().length === 0) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "ENCRYPTION_KEY environment variable is required in production."
      );
    }
    return crypto
      .createHash("sha256")
      .update("dev-insecure-vjc-encryption-key")
      .digest();
  }

  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }

  return crypto.createHash("sha256").update(trimmed, "utf8").digest();
}

export function encryptSecret(plainText: string): string {
  if (!plainText) return "";
  const key = deriveEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${ENCRYPTION_PREFIX}${iv.toString("hex")}:${authTag.toString(
    "hex"
  )}:${encrypted.toString("hex")}`;
}

export function decryptSecret(storedValue: string): string {
  if (!storedValue) return "";
  if (!storedValue.startsWith(ENCRYPTION_PREFIX)) {
    return storedValue;
  }

  const payload = storedValue.slice(ENCRYPTION_PREFIX.length);
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted setting payload format.");
  }

  const [ivHex, authTagHex, cipherHex] = parts;
  const key = deriveEncryptionKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(cipherHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

function getFallbackValue(key: SettingKey): string {
  const envVal = process.env[key];
  if (typeof envVal === "string" && envVal.length > 0) {
    return envVal;
  }
  return DEFAULT_SETTINGS[key];
}

export async function getSetting(key: SettingKey): Promise<string> {
  try {
    const row = await prisma.setting.findUnique({ where: { key } });
    if (row && row.value.length > 0) {
      return row.isSecret ? decryptSecret(row.value) : row.value;
    }
  } catch {
    // Fall back to environment variables / defaults when DB is unavailable
  }
  return getFallbackValue(key);
}

export async function setSetting(
  key: SettingKey,
  value: string,
  options?: { isSecret?: boolean }
): Promise<void> {
  const isSecret = options?.isSecret ?? SECRET_SETTING_KEYS.has(key);
  const storedValue = isSecret && value ? encryptSecret(value) : value;

  await prisma.setting.upsert({
    where: { key },
    update: { value: storedValue, isSecret },
    create: { key, value: storedValue, isSecret },
  });
}

export async function getAllSettings(): Promise<Record<SettingKey, string>> {
  const result = {} as Record<SettingKey, string>;
  for (const key of ALL_SETTING_KEYS) {
    result[key] = getFallbackValue(key);
  }

  try {
    const rows = await prisma.setting.findMany();
    for (const row of rows) {
      const key = row.key as SettingKey;
      if (key in result && row.value.length > 0) {
        result[key] = row.isSecret ? decryptSecret(row.value) : row.value;
      }
    }
  } catch {
    // Fall back to environment variables / defaults when DB is unavailable
  }

  return result;
}
