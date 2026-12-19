import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ALLOWED_EVENTS = [
  "page_view",
  "whatsapp_click",
  "phone_click",
  "form_submit",
] as const;

const optionalString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null));

const trackSchema = z.object({
  eventType: z.enum(ALLOWED_EVENTS),
  path: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .transform((val) => (val.startsWith("/") ? val : `/${val}`)),
  referrer: optionalString(500),
  utmSource: optionalString(150),
  utmMedium: optionalString(150),
  utmCampaign: optionalString(150),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid payload." },
        { status: 400 }
      );
    }

    const parsed = trackSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid analytics event payload." },
        { status: 400 }
      );
    }

    const { eventType, path, referrer, utmSource, utmMedium, utmCampaign } =
      parsed.data;

    const headerReferer = request.headers.get("referer");
    const userAgent = request.headers.get("user-agent")?.slice(0, 500) || null;

    await prisma.analyticsEvent.create({
      data: {
        eventType,
        path,
        referrer: (referrer || headerReferer)?.slice(0, 500) || null,
        utmSource,
        utmMedium,
        utmCampaign,
        userAgent,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[api/public/track] Failed to record event:", err);
    return NextResponse.json(
      { ok: false, error: "Could not record event." },
      { status: 500 }
    );
  }
}
