import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { withAdminGuard } from "@/lib/admin-guard";
import { getAzureEmailStatus } from "@/lib/azure-email";
import {
  serializeOutreachLead,
  type LeadsSummaryStats,
  type OutreachConfigStatus,
} from "@/lib/outreach-utils";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";

export const GET = withAdminGuard(
  async (request: NextRequest) => {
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
        leads: leads.map(serializeOutreachLead),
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
  },
  {
    unauthorizedMessage: "Unauthorized. Silakan login sebagai admin.",
  }
);
