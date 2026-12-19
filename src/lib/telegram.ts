import { getSetting, redactSecrets } from "@/lib/settings";

export interface TelegramLeadPayload {
  name: string;
  phone: string;
  email?: string | null;
  city?: string | null;
  propertyType?: string | null;
  message?: string | null;
  source?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
}

export interface TelegramResult {
  ok: boolean;
  error?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const TELEGRAM_TOKEN_REGEX = /^[0-9]+:[A-Za-z0-9_-]{10,200}$/;

async function sendTelegramMessage(htmlText: string): Promise<TelegramResult> {
  const [rawToken, rawChatId] = await Promise.all([
    getSetting("TELEGRAM_BOT_TOKEN"),
    getSetting("TELEGRAM_CHAT_ID"),
  ]);

  const token = rawToken.trim();
  const chatId = rawChatId.trim();

  if (!token || !chatId) {
    return {
      ok: false,
      error: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.",
    };
  }

  if (!TELEGRAM_TOKEN_REGEX.test(token)) {
    return {
      ok: false,
      error: "Format TELEGRAM_BOT_TOKEN tidak valid.",
    };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: htmlText,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Telegram API error (${response.status}): ${redactSecrets(
          errText.slice(0, 300),
          [token]
        )}`,
      };
    }

    return { ok: true };
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? redactSecrets(err.message, [token])
        : "Unknown Telegram error.";
    return {
      ok: false,
      error: safeMsg,
    };
  }
}

export async function notifyTelegramLead(
  lead: TelegramLeadPayload
): Promise<TelegramResult> {
  const lines: string[] = [
    "<b>Lead Baru — Vens Jaya Computindo (VJC)</b>",
    "",
    `<b>Nama:</b> ${escapeHtml(lead.name)}`,
    `<b>Telepon/WA:</b> ${escapeHtml(lead.phone)}`,
  ];

  if (lead.email) lines.push(`<b>Email:</b> ${escapeHtml(lead.email)}`);
  if (lead.city) lines.push(`<b>Kota:</b> ${escapeHtml(lead.city)}`);
  if (lead.propertyType) {
    lines.push(`<b>Tipe Properti:</b> ${escapeHtml(lead.propertyType)}`);
  }
  if (lead.source) lines.push(`<b>Sumber:</b> ${escapeHtml(lead.source)}`);
  if (lead.utmSource || lead.utmMedium || lead.utmCampaign) {
    const utm = [lead.utmSource, lead.utmMedium, lead.utmCampaign]
      .filter(Boolean)
      .join(" / ");
    lines.push(`<b>UTM:</b> ${escapeHtml(utm)}`);
  }
  if (lead.message) {
    lines.push("", `<b>Pesan:</b>\n${escapeHtml(lead.message)}`);
  }

  return sendTelegramMessage(lines.join("\n"));
}

export async function sendTelegramTestMessage(
  customMessage?: string
): Promise<TelegramResult> {
  const text =
    customMessage && customMessage.trim().length > 0
      ? escapeHtml(customMessage.trim())
      : "<b>Tes Notifikasi Vens Jaya Computindo (VJC)</b>\nKoneksi bot Telegram berhasil dikonfigurasi.";
  return sendTelegramMessage(text);
}
