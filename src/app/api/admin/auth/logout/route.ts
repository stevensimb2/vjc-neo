import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/auth";

export async function POST() {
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
