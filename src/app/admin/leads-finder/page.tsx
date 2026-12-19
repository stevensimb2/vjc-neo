import Link from "next/link";
import { Lock } from "lucide-react";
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
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#1B0D8E]/10 text-[#1B0D8E]">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-[#0F172A]">
          Sesi Admin Diperlukan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Silakan login ke panel admin Vens Jaya Computindo terlebih dahulu
          untuk mengakses modul Jabodetabek Lead Finder &amp; Azure Email
          Outreach.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/admin"
            className="rounded-lg bg-[#1B0D8E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#150A6E]"
          >
            Kembali ke Admin
          </Link>
        </div>
      </div>
    );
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
