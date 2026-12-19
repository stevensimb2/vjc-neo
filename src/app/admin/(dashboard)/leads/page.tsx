import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LeadsManager from "@/components/admin/LeadsManager";
import {
  createEmptyLeadCounts,
  LEAD_STATUSES,
  type LeadStatus,
  type LeadStatusCounts,
  type SerializedLead,
} from "@/components/admin/analytics-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Leads",
};

export default async function AdminLeadsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let leads: SerializedLead[] = [];
  const counts: LeadStatusCounts = createEmptyLeadCounts();
  let dbWarning: string | null = null;

  try {
    const [rows, statusGroups] = await Promise.all([
      prisma.customerLead.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      prisma.customerLead.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    for (const group of statusGroups) {
      const count = group._count._all;
      counts.total += count;
      if ((LEAD_STATUSES as readonly string[]).includes(group.status)) {
        counts[group.status as LeadStatus] = count;
      }
    }

    leads = rows.map((lead) => ({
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
    console.error("[admin/leads] Failed to load leads:", error);
    dbWarning =
      "Tidak dapat memuat data leads dari database saat ini. Periksa koneksi PostgreSQL.";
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
      <LeadsManager initialLeads={leads} initialCounts={counts} />
    </div>
  );
}
