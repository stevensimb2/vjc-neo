import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import { sendTelegramTestMessage } from "@/lib/telegram";

const testTelegramSchema = z
  .object({
    message: z.string().max(1000).optional(),
  })
  .optional();

export const POST = withAdminGuard(
  async (request: NextRequest) => {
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
  },
  {
    rateLimit: {
      namespace: "admin-test-telegram",
      limit: 10,
      windowMs: 5 * 60 * 1000,
      errorMessage:
        "Terlalu banyak percobaan tes Telegram. Silakan tunggu beberapa menit.",
    },
  }
);
