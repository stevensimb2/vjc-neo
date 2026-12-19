import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { sendTelegramTestMessage } from "@/lib/telegram";

const testTelegramSchema = z
  .object({
    message: z.string().max(1000).optional(),
  })
  .optional();

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody: unknown = await request.json().catch(() => undefined);
    const parsed = testTelegramSchema.safeParse(rawBody);
    const message = parsed.success ? parsed.data?.message : undefined;

    const result = await sendTelegramTestMessage(message);
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Gagal mengirim pesan tes Telegram.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/settings/test-telegram] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Terjadi kesalahan saat menghubungi Telegram API.",
      },
      { status: 500 }
    );
  }
}
