import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { getAzureEmailStatus } from "@/lib/azure-email";
import { LeadsFinderClient } from "@/components/leads-finder/LeadsFinderClient";
import type {
  LeadsSummaryStats,
  OutreachConfigStatus,
  OutreachEmailStatusType,
  OutreachLeadDTO,
} from "@/components/leads-finder/constants";

export const dynamic = "force-dynamic";

export default async function LeadsFinderPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  let initialLeads: OutreachLeadDTO[] = [];
  let initialStats: LeadsSummaryStats = {
    total: 0,
    withEmail: 0,
    pending: 0,
    sent: 0,
    failed: 0,
  };
  let initialConfig: OutreachConfigStatus = {
    azureConfigured: false,
    azureSenderEmail: "",
    googlePlacesConfigured: false,
    businessName: "Vens Jaya Computindo",
    businessPhone: "+62 851 7303 8819",
  };

  try {
    const [leads, total, withEmail, pending, sent, failed, azureStatus, googleKey] =
      await Promise.all([
        prisma.outreachLead.findMany({
          orderBy: { createdAt: "desc" },
          take: 500,
        }),
        prisma.outreachLead.count(),
        prisma.outreachLead.count({
          where: { AND: [{ email: { not: null } }, { email: { not: "" } }] },
        }),
        prisma.outreachLead.count({ where: { emailStatus: "PENDING" } }),
        prisma.outreachLead.count({ where: { emailStatus: "SENT" } }),
        prisma.outreachLead.count({ where: { emailStatus: "FAILED" } }),
        getAzureEmailStatus(),
        getSetting("GOOGLE_PLACES_API_KEY"),
      ]);

    initialLeads = leads.map((lead) => ({
      id: lead.id,
      businessName: lead.businessName,
      category: lead.category,
      city: lead.city,
      address: lead.address,
      phone: lead.phone,
      email: lead.email,
      website: lead.website,
      source: lead.source,
      emailStatus: lead.emailStatus as OutreachEmailStatusType,
      lastEmailedAt: lead.lastEmailedAt ? lead.lastEmailedAt.toISOString() : null,
      createdAt: lead.createdAt.toISOString(),
    }));

    initialStats = { total, withEmail, pending, sent, failed };
    initialConfig = {
      azureConfigured: azureStatus.configured,
      azureSenderEmail: azureStatus.senderEmail,
      googlePlacesConfigured: googleKey.trim().length > 0,
      businessName: azureStatus.businessName,
      businessPhone: azureStatus.businessPhone,
    };
  } catch (err) {
    console.error("[admin/leads-finder] failed loading initial state:", err);
  }

  return (
    <LeadsFinderClient
      initialLeads={initialLeads}
      initialStats={initialStats}
      initialConfig={initialConfig}
    />
  );
}
