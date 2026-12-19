import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  aggregateAnalytics,
  createEmptyLeadCounts,
  getRangeStartDate,
  LEAD_STATUSES,
  parseAnalyticsRange,
  type LeadStatus,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rangeParam = request.nextUrl.searchParams.get("range");
  const range = parseAnalyticsRange(rangeParam);
  const startDate = getRangeStartDate(range);

  try {
    const [events, statusGroups, recentLeadRows] = await Promise.all([
      prisma.analyticsEvent.findMany({
        where: startDate ? { createdAt: { gte: startDate } } : undefined,
        select: {
          eventType: true,
          path: true,
          referrer: true,
          utmSource: true,
        },
        orderBy: { createdAt: "desc" },
        take: 25000,
      }),
      prisma.customerLead.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.customerLead.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const analytics = aggregateAnalytics(events);

    const leadCounts = createEmptyLeadCounts();
    for (const group of statusGroups) {
      const count = group._count._all;
      leadCounts.total += count;
      if ((LEAD_STATUSES as readonly string[]).includes(group.status)) {
        leadCounts[group.status as LeadStatus] = count;
      }
    }

    const recentLeads: SerializedLead[] = recentLeadRows.map((lead) => ({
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

    return NextResponse.json({
      range,
      analytics,
      leadCounts,
      recentLeads,
    });
  } catch (error) {
    console.error("[admin/analytics GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data analitik dari database." },
      { status: 500 }
    );
  }
}
