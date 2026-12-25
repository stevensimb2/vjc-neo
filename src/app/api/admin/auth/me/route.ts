import { NextResponse } from "next/server";
import { withAdminGuard } from "@/lib/admin-guard";

export const GET = withAdminGuard(async (_request, _context, session) => {
  return NextResponse.json({
    authenticated: true,
    user: {
      userId: session.userId,
      email: session.email,
      exp: session.exp,
    },
  });
});
