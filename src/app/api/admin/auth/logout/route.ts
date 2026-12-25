import { NextRequest, NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await clearAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/auth/logout] Error:", error);
    return NextResponse.json(
      { error: "Gagal keluar dari sesi." },
      { status: 500 }
    );
  }
}
