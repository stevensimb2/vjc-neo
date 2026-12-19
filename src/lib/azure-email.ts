import { EmailClient, type EmailMessage } from "@azure/communication-email";
import { getSetting, redactSecrets } from "@/lib/settings";
import {
  DEFAULT_OUTREACH_TEMPLATE,
  isValidEmailAddress,
  renderTemplateText,
  type EmailTemplateVariables,
} from "@/components/leads-finder/constants";

export { DEFAULT_OUTREACH_TEMPLATE, isValidEmailAddress, renderTemplateText };
export type { EmailTemplateVariables };

export interface AzureEmailConfigStatus {
  configured: boolean;
  senderEmail: string;
  businessName: string;
  businessPhone: string;
  businessWhatsapp: string;
  missing: Array<"AZURE_CS_CONNECTION_STRING" | "AZURE_SENDER_EMAIL">;
}

export interface SendAzureEmailInput {
  to: string;
  recipientName?: string;
  subject: string;
  plainText: string;
  html?: string;
  businessName?: string;
  senderPhone?: string;
  businessWhatsapp?: string;
}

export interface SendAzureEmailResult {
  ok: boolean;
  messageId?: string;
  status?: string;
  error?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeEmailHeader(input: string, maxLength: number): string {
  return input
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function normalizeWhatsappDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits || "6285173038819";
}

export function buildProposalEmailHtml(
  plainText: string,
  options?: {
    businessName?: string;
    senderPhone?: string;
    businessWhatsapp?: string;
  }
): string {
  const brandName = options?.businessName?.trim() || "Vens Jaya Computindo";
  const phone = options?.senderPhone?.trim() || "+62 851 7303 8819";
  const waDigits = normalizeWhatsappDigits(options?.businessWhatsapp || phone);

  const paragraphs = plainText
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n").map((line) => line.trim());
      const isBulletList =
        lines.length > 0 && lines.every((line) => line.startsWith("- "));

      if (isBulletList) {
        const items = lines
          .map((line) => `<li style="margin-bottom:6px;">${escapeHtml(line.slice(2).trim())}</li>`)
          .join("");
        return `<ul style="margin:0 0 16px 0;padding-left:20px;color:#334155;font-size:15px;line-height:1.6;">${items}</ul>`;
      }

      const content = lines.map((line) => escapeHtml(line)).join("<br />");
      return `<p style="margin:0 0 16px 0;color:#334155;font-size:15px;line-height:1.65;">${content}</p>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(brandName)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F1F5F9;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;">
          <tr>
            <td style="background-color:#1B0D8E;padding:24px 28px;">
              <p style="margin:0;font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">${escapeHtml(brandName)}</p>
              <p style="margin:4px 0 0 0;font-size:13px;color:#BAE6FD;">Solusi CCTV &amp; Sistem Keamanan Profesional — Jabodetabek</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${paragraphs}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 8px 0;">
                <tr>
                  <td style="border-radius:8px;background-color:#10B981;">
                    <a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">
                      Hubungi via WhatsApp (${escapeHtml(phone)})
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 28px;font-size:12px;color:#64748B;line-height:1.5;">
              <strong style="color:#0F172A;">${escapeHtml(brandName)} (VJC)</strong><br />
              Telepon / WhatsApp: ${escapeHtml(phone)}<br />
              Email ini dikirimkan sebagai penawaran layanan B2B sistem keamanan. Jika tidak relevan, silakan abaikan email ini.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function getAzureEmailStatus(): Promise<AzureEmailConfigStatus> {
  const [connectionString, senderEmail, businessName, businessPhone, businessWhatsapp] =
    await Promise.all([
      getSetting("AZURE_CS_CONNECTION_STRING"),
      getSetting("AZURE_SENDER_EMAIL"),
      getSetting("BUSINESS_NAME"),
      getSetting("BUSINESS_PHONE"),
      getSetting("BUSINESS_WHATSAPP"),
    ]);

  const missing: Array<"AZURE_CS_CONNECTION_STRING" | "AZURE_SENDER_EMAIL"> = [];
  if (!connectionString.trim()) {
    missing.push("AZURE_CS_CONNECTION_STRING");
  }
  if (!senderEmail.trim()) {
    missing.push("AZURE_SENDER_EMAIL");
  }

  return {
    configured: missing.length === 0,
    senderEmail: senderEmail.trim(),
    businessName: businessName.trim() || "Vens Jaya Computindo",
    businessPhone: businessPhone.trim() || "+62 851 7303 8819",
    businessWhatsapp: businessWhatsapp.trim() || "6285173038819",
    missing,
  };
}

export async function sendAzureEmail(
  input: SendAzureEmailInput
): Promise<SendAzureEmailResult> {
  const recipient = input.to.trim();
  if (!isValidEmailAddress(recipient)) {
    return {
      ok: false,
      error: `Alamat email tujuan tidak valid: ${recipient}`,
    };
  }

  const [connectionString, senderEmail, defaultBrand, defaultPhone, defaultWa] =
    await Promise.all([
      getSetting("AZURE_CS_CONNECTION_STRING"),
      getSetting("AZURE_SENDER_EMAIL"),
      getSetting("BUSINESS_NAME"),
      getSetting("BUSINESS_PHONE"),
      getSetting("BUSINESS_WHATSAPP"),
    ]);

  const cleanConnectionString = connectionString.trim();
  const cleanSenderEmail = senderEmail.trim();

  if (!cleanConnectionString || !cleanSenderEmail) {
    return {
      ok: false,
      error:
        "AZURE_CS_CONNECTION_STRING atau AZURE_SENDER_EMAIL belum dikonfigurasi di Settings.",
    };
  }

  if (!isValidEmailAddress(cleanSenderEmail)) {
    return {
      ok: false,
      error: "Format AZURE_SENDER_EMAIL tidak valid.",
    };
  }

  const safeSubject = sanitizeEmailHeader(input.subject, 250);
  if (!safeSubject) {
    return {
      ok: false,
      error: "Subjek email tidak valid.",
    };
  }
  const safeRecipientName = input.recipientName
    ? sanitizeEmailHeader(input.recipientName, 150)
    : "";

  try {
    const client = new EmailClient(cleanConnectionString);
    const htmlContent =
      input.html ??
      buildProposalEmailHtml(input.plainText, {
        businessName: input.businessName || defaultBrand,
        senderPhone: input.senderPhone || defaultPhone,
        businessWhatsapp: input.businessWhatsapp || defaultWa,
      });

    const message: EmailMessage = {
      senderAddress: cleanSenderEmail,
      content: {
        subject: safeSubject,
        plainText: input.plainText,
        html: htmlContent,
      },
      recipients: {
        to: [
          safeRecipientName
            ? { address: recipient, displayName: safeRecipientName }
            : { address: recipient },
        ],
      },
    };

    const poller = await client.beginSend(message, {
      abortSignal: AbortSignal.timeout(30_000),
    });
    const result = await poller.pollUntilDone();

    if (result.status === "Succeeded") {
      return {
        ok: true,
        messageId: result.id,
        status: result.status,
      };
    }

    return {
      ok: false,
      messageId: result.id,
      status: result.status,
      error: redactSecrets(
        result.error?.message ||
          `Azure Communication Services mengembalikan status: ${result.status}`,
        [cleanConnectionString]
      ),
    };
  } catch (err) {
    return {
      ok: false,
      error: redactSecrets(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim email via Azure.",
        [cleanConnectionString]
      ),
    };
  }
}
