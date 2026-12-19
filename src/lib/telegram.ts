import { getSetting } from "@/lib/settings";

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

async function sendTelegramMessage(htmlText: string): Promise<TelegramResult> {
  const [token, chatId] = await Promise.all([
    getSetting("TELEGRAM_BOT_TOKEN"),
    getSetting("TELEGRAM_CHAT_ID"),
  ]);

  if (!token || !chatId) {
    return {
      ok: false,
      error: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.",
    };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: htmlText,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Telegram API error (${response.status}): ${errText}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown Telegram error.",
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
