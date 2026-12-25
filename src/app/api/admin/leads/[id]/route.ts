import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { LEAD_STATUSES } from "@/components/admin/analytics-utils";

const patchLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export const GET = withAdminGuard<RouteContext>(
  async (_request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      const lead = await prisma.customerLead.findUnique({ where: { id } });
      if (!lead) {
        return NextResponse.json(
          { error: "Lead tidak ditemukan." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        lead: {
          ...lead,
          createdAt: lead.createdAt.toISOString(),
        },
      });
    } catch (error) {
      console.error("[admin/leads/[id] GET] Error:", error);
      return NextResponse.json(
        { error: "Gagal memuat lead." },
        { status: 500 }
      );
    }
  }
);

export const PATCH = withAdminGuard<RouteContext>(
  async (request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      const body: unknown = await request.json().catch(() => null);
      const parsed = patchLeadSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              "Status lead tidak valid. Gunakan NEW, CONTACTED, SURVEY, atau CLOSED.",
          },
          { status: 400 }
        );
      }

      const updated = await prisma.customerLead.update({
        where: { id },
        data: { status: parsed.data.status },
      });

      return NextResponse.json({
        ok: true,
        lead: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return NextResponse.json(
          { error: "Lead tidak ditemukan." },
          { status: 404 }
        );
      }
      console.error("[admin/leads/[id] PATCH] Error:", error);
      return NextResponse.json(
        { error: "Gagal memperbarui status lead." },
        { status: 500 }
      );
    }
  }
);

export const DELETE = withAdminGuard<RouteContext>(
  async (_request: NextRequest, context: RouteContext) => {
    const { id } = await context.params;
    try {
      await prisma.customerLead.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return NextResponse.json(
          { error: "Lead tidak ditemukan." },
          { status: 404 }
        );
      }
      console.error("[admin/leads/[id] DELETE] Error:", error);
      return NextResponse.json(
        { error: "Gagal menghapus lead." },
        { status: 500 }
      );
    }
  }
);
