import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { redactSecrets } from "@/lib/settings";
import { notifyTelegramLead } from "@/lib/telegram";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null));

const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama terlalu panjang."),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp / telepon minimal 8 digit.")
    .max(30, "Nomor telepon terlalu panjang.")
    .regex(/^[0-9+\-\s()]+$/, "Format nomor telepon tidak valid.")
    .refine(
      (val) => val.replace(/\D/g, "").length >= 8,
      "Nomor WhatsApp / telepon minimal 8 digit angka."
    ),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .nullable()
    .refine(
      (val) => !val || z.string().email().safeParse(val).success,
      "Format email tidak valid."
    )
    .transform((val) => (val && val.length > 0 ? val : null)),
  city: optionalTrimmedString(100),
  propertyType: optionalTrimmedString(80),
  message: optionalTrimmedString(2000),
  source: optionalTrimmedString(120),
  referrer: optionalTrimmedString(300),
  utmSource: optionalTrimmedString(120),
  utmMedium: optionalTrimmedString(120),
  utmCampaign: optionalTrimmedString(120),
  website: z.string().max(500).optional(), // Honeypot field
});

function buildSourceLabel(
  source: string | null,
  referrer: string | null
): string | null {
  const cleanSource = source?.trim().slice(0, 120) || null;
  const cleanRef = referrer?.trim().slice(0, 300) || null;

  if (cleanSource && cleanRef) {
    try {
      const host = new URL(cleanRef).hostname;
      return `${cleanSource} (ref: ${host})`.slice(0, 200);
    } catch {
      return `${cleanSource} (ref: ${cleanRef})`.slice(0, 200);
    }
  }
  return (cleanSource || cleanRef || "website").slice(0, 200);
}

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(request, {
    namespace: "public-leads",
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Terlalu banyak permintaan dalam waktu singkat. Silakan coba lagi beberapa menit lagi atau hubungi WhatsApp kami.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { ok: false, error: "Format data tidak valid." },
        { status: 400 }
      );
    }

    const parsed = leadSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Mohon periksa kembali data yang Anda isi.";
      return NextResponse.json(
        { ok: false, error: firstError, issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Silent accept for spam honeypot
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted" }, { status: 201 });
    }

    const headerReferer = request.headers.get("referer")?.slice(0, 300) || null;
    const effectiveReferrer = data.referrer || headerReferer || null;
    const effectiveSource = buildSourceLabel(data.source, effectiveReferrer);

    const created = await prisma.customerLead.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        city: data.city,
        propertyType: data.propertyType,
        message: data.message,
        source: effectiveSource,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        status: "NEW",
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        city: true,
        propertyType: true,
        message: true,
        source: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
      },
    });

    // Notify Telegram non-destructively (do not fail customer submission if bot is unconfigured)
    try {
      await notifyTelegramLead({
        name: created.name,
        phone: created.phone,
        email: created.email,
        city: created.city,
        propertyType: created.propertyType,
        message: created.message,
        source: created.source,
        utmSource: created.utmSource,
        utmMedium: created.utmMedium,
        utmCampaign: created.utmCampaign,
      });
    } catch (telegramErr) {
      console.error(
        "[api/public/leads] Telegram notification failed:",
        telegramErr instanceof Error
          ? redactSecrets(telegramErr.message)
          : "Unknown error"
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        message:
          "Terima kasih! Permintaan konsultasi Anda telah kami terima. Tim Vens Jaya Computindo akan segera menghubungi Anda.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/public/leads] Failed to create lead:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Terjadi gangguan sementara saat menyimpan data. Silakan hubungi kami langsung melalui WhatsApp.",
      },
      { status: 500 }
    );
  }
}
