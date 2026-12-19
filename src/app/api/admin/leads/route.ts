import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createEmptyLeadCounts,
  LEAD_STATUSES,
  type LeadStatus,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const statusParam = request.nextUrl.searchParams.get("status")?.trim().toUpperCase();
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";

  const where: Prisma.CustomerLeadWhereInput = {};
  if (
    statusParam &&
    statusParam !== "ALL" &&
    (LEAD_STATUSES as readonly string[]).includes(statusParam)
  ) {
    where.status = statusParam;
  }

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
    ];
  }

  try {
    const [rows, statusGroups] = await Promise.all([
      prisma.customerLead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      prisma.customerLead.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    const counts = createEmptyLeadCounts();
    for (const group of statusGroups) {
      const count = group._count._all;
      counts.total += count;
      if ((LEAD_STATUSES as readonly string[]).includes(group.status)) {
        counts[group.status as LeadStatus] = count;
      }
    }

    const leads: SerializedLead[] = rows.map((lead) => ({
      id: lead.id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      city: lead.city,
      propertyType: lead.propertyType,
      message: lead.message,
      source: lead.source,
      utmSource: lead.utmSource,
      utmMedium: lead.utmMedium,
      utmCampaign: lead.utmCampaign,
      status: lead.status,
      createdAt: lead.createdAt.toISOString(),
    }));

    return NextResponse.json({ leads, counts });
  } catch (error) {
    console.error("[admin/leads GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar lead dari database." },
      { status: 500 }
    );
  }
}
