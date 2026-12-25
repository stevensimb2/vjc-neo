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
