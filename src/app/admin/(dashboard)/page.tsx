import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardOverview from "@/components/admin/DashboardOverview";
import {
  aggregateAnalytics,
  createEmptyLeadCounts,
  getRangeStartDate,
  LEAD_STATUSES,
  type AggregatedAnalytics,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
};

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const initialRange = "30d" as const;
  const startDate = getRangeStartDate(initialRange);

  let analytics: AggregatedAnalytics = {
    totalVisits: 0,
    totalEvents: 0,
    aiVisits: 0,
    clicks: { whatsapp_click: 0, phone_click: 0, form_submit: 0, total: 0 },
    topSources: [],
    aiSources: [],
    topPages: [],
  };
  const leadCounts: LeadStatusCounts = createEmptyLeadCounts();
  let recentLeads: SerializedLead[] = [];
  let dbWarning: string | null = null;

  try {
    const [events, statusGroups, leadRows] = await Promise.all([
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

    analytics = aggregateAnalytics(events);
    for (const group of statusGroups) {
      const count = group._count._all;
      leadCounts.total += count;
      if ((LEAD_STATUSES as readonly string[]).includes(group.status)) {
        leadCounts[group.status as LeadStatus] = count;
      }
    }

    recentLeads = leadRows.map((lead) => ({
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
  } catch (error) {
    console.error("[admin/dashboard] Failed to load overview:", error);
    dbWarning =
      "Tidak dapat memuat data dari database saat ini. Pastikan PostgreSQL berjalan dan DATABASE_URL sudah dikonfigurasi.";
  }

  return (
    <div className="space-y-4">
      {dbWarning && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {dbWarning}
        </div>
      )}
      <DashboardOverview
        initialRange={initialRange}
        initialAnalytics={analytics}
        initialLeadCounts={leadCounts}
        initialRecentLeads={recentLeads}
      />
    </div>
  );
}
