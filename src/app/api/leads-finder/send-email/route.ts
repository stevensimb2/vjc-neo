import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import {
  DEFAULT_OUTREACH_TEMPLATE,
  getAzureEmailStatus,
  isValidEmailAddress,
  renderTemplateText,
  sendAzureEmail,
} from "@/lib/azure-email";
import { prisma } from "@/lib/prisma";
import { redactSecrets } from "@/lib/settings";

const sendEmailSchema = z
  .object({
    leadId: z.string().trim().min(1).optional(),
    leadIds: z.array(z.string().trim().min(1)).max(50).optional(),
    subject: z
      .string()
      .trim()
      .min(3, "Subjek minimal 3 karakter.")
      .max(200, "Subjek maksimal 200 karakter.")
      .optional(),
    body: z
      .string()
      .trim()
      .min(10, "Isi email minimal 10 karakter.")
      .max(10000, "Isi email maksimal 10.000 karakter.")
      .optional(),
  })
  .refine(
    (data) => Boolean(data.leadId || (data.leadIds && data.leadIds.length > 0)),
    { message: "Pilih minimal satu lead untuk dikirim email." }
  );

interface SendLeadResult {
  leadId: string;
  businessName: string;
  email: string | null;
  status: "SENT" | "FAILED" | "SKIPPED";
  messageId?: string;
  error?: string;
}

export const POST = withAdminGuard(
  async (request: NextRequest) => {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Body request harus berupa JSON yang valid." },
        { status: 400 }
      );
    }

    const parsed = sendEmailSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Data pengiriman email tidak valid.",
        },
        { status: 400 }
      );
    }

    const azureStatus = await getAzureEmailStatus();
    if (!azureStatus.configured) {
      return NextResponse.json(
        {
          error: `Konfigurasi Azure Communication Services belum lengkap (${azureStatus.missing.join(
            ", "
          )}). Silakan lengkapi di menu Settings terlebih dahulu.`,
          missing: azureStatus.missing,
        },
        { status: 400 }
      );
    }

    const targetIds = Array.from(
      new Set([
        ...(parsed.data.leadId ? [parsed.data.leadId] : []),
        ...(parsed.data.leadIds ?? []),
      ])
    );

    if (targetIds.length === 0 || targetIds.length > 50) {
      return NextResponse.json(
        { error: "Jumlah penerima harus antara 1 hingga 50 lead per pengiriman." },
        { status: 400 }
      );
    }

    const subjectTemplate =
      parsed.data.subject || DEFAULT_OUTREACH_TEMPLATE.subject;
    const bodyTemplate = parsed.data.body || DEFAULT_OUTREACH_TEMPLATE.body;

    try {
      const leads = await prisma.outreachLead.findMany({
        where: { id: { in: targetIds } },
      });

      if (leads.length === 0) {
        return NextResponse.json(
          { error: "Lead yang dipilih tidak ditemukan di database." },
          { status: 404 }
        );
      }

      const results: SendLeadResult[] = [];
      let sent = 0;
      let failed = 0;
      let skipped = 0;

      for (const lead of leads) {
        const recipientEmail = lead.email?.trim() || "";
        if (!recipientEmail || !isValidEmailAddress(recipientEmail)) {
          skipped += 1;
          results.push({
            leadId: lead.id,
            businessName: lead.businessName,
            email: lead.email,
            status: "SKIPPED",
            error: "Alamat email belum tersedia atau tidak valid.",
          });
          continue;
        }

        const variables = {
          businessName: lead.businessName,
          city: lead.city?.trim() || "Jabodetabek",
          senderPhone: azureStatus.businessPhone,
        };

        const renderedSubject = renderTemplateText(subjectTemplate, variables);
        const renderedBody = renderTemplateText(bodyTemplate, variables);

        const sendResult = await sendAzureEmail({
          to: recipientEmail,
          recipientName: lead.businessName,
          subject: renderedSubject,
          plainText: renderedBody,
          businessName: azureStatus.businessName,
          senderPhone: azureStatus.businessPhone,
          businessWhatsapp: azureStatus.businessWhatsapp,
        });

        const now = new Date();
        if (sendResult.ok) {
          sent += 1;
          await prisma.outreachLead.update({
            where: { id: lead.id },
            data: {
              emailStatus: "SENT",
              lastEmailedAt: now,
            },
          });
          results.push({
            leadId: lead.id,
            businessName: lead.businessName,
            email: recipientEmail,
            status: "SENT",
            messageId: sendResult.messageId,
          });
        } else {
          failed += 1;
          await prisma.outreachLead.update({
            where: { id: lead.id },
            data: {
              emailStatus: "FAILED",
              lastEmailedAt: now,
            },
          });
          results.push({
            leadId: lead.id,
            businessName: lead.businessName,
            email: recipientEmail,
            status: "FAILED",
            error: sendResult.error,
          });
        }
      }

      return NextResponse.json({
        ok: true,
        summary: {
          total: leads.length,
          sent,
          failed,
          skipped,
        },
        results,
      });
    } catch (err) {
      console.error(
        "[leads-finder/send-email] POST error:",
        err instanceof Error ? redactSecrets(err.message) : "Unknown error"
      );
      return NextResponse.json(
        { error: "Terjadi kesalahan saat memproses pengiriman email Azure." },
        { status: 500 }
      );
    }
  },
  {
    unauthorizedMessage: "Unauthorized. Silakan login sebagai admin.",
    rateLimit: {
      namespace: "admin-leads-send-email",
      limit: 10,
      windowMs: 10 * 60 * 1000,
      errorMessage:
        "Batas pengiriman email tercapai. Silakan tunggu beberapa menit sebelum mengirim lagi.",
    },
  }
);
