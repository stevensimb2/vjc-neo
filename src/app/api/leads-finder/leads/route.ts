import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { getAzureEmailStatus } from "@/lib/azure-email";
import type {
  LeadsSummaryStats,
  OutreachConfigStatus,
  OutreachEmailStatusType,
  OutreachLeadDTO,
} from "@/components/leads-finder/constants";

function serializeLead(lead: {
  id: string;
  businessName: string;
  category: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  source: string | null;
  emailStatus: string;
  lastEmailedAt: Date | null;
  createdAt: Date;
}): OutreachLeadDTO {
  return {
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
  };
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Silakan login sebagai admin." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = request.nextUrl;
    const city = searchParams.get("city")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const emailStatus = searchParams.get("emailStatus")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";
    const hasEmail = searchParams.get("hasEmail")?.trim() || "";

    const where: Prisma.OutreachLeadWhereInput = {};

    if (city) {
      where.city = { equals: city, mode: "insensitive" };
    }
    if (category) {
      where.category = { equals: category, mode: "insensitive" };
    }
    if (
      emailStatus === "PENDING" ||
      emailStatus === "SENT" ||
      emailStatus === "FAILED"
    ) {
      where.emailStatus = emailStatus;
    }
    if (hasEmail === "true") {
      where.AND = [{ email: { not: null } }, { email: { not: "" } }];
    } else if (hasEmail === "false") {
      where.OR = [{ email: null }, { email: "" }];
    }
    if (search) {
      const searchConditions: Prisma.OutreachLeadWhereInput[] = [
        { businessName: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { website: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
      if (where.OR) {
        where.AND = [
          ...(Array.isArray(where.AND) ? where.AND : []),
          { OR: where.OR },
          { OR: searchConditions },
        ];
        delete where.OR;
      } else {
        where.OR = searchConditions;
      }
    }

    const [leads, total, withEmail, pending, sent, failed, azureStatus, googleKey] =
      await Promise.all([
        prisma.outreachLead.findMany({
          where,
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

    const stats: LeadsSummaryStats = { total, withEmail, pending, sent, failed };
    const config: OutreachConfigStatus = {
      azureConfigured: azureStatus.configured,
      azureSenderEmail: azureStatus.senderEmail,
      googlePlacesConfigured: googleKey.trim().length > 0,
      businessName: azureStatus.businessName,
      businessPhone: azureStatus.businessPhone,
    };

    return NextResponse.json({
      leads: leads.map(serializeLead),
      stats,
      config,
    });
  } catch (err) {
    console.error("[leads-finder/leads] GET error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar lead dari database." },
      { status: 500 }
    );
  }
}
