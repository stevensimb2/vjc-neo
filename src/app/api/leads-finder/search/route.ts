import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAdminGuard } from "@/lib/admin-guard";
import {
  discoverFromGooglePlaces,
  discoverFromOverpass,
  type DiscoveredBusiness,
} from "@/lib/leads-discovery";
import {
  BUSINESS_CATEGORIES,
  JABODETABEK_AREAS,
  normalizeDedupeKey,
  serializeOutreachLead,
  type SearchProvider,
} from "@/lib/outreach-utils";
import { prisma } from "@/lib/prisma";
import { getSetting, redactSecrets } from "@/lib/settings";

const searchRequestSchema = z.object({
  area: z.enum(JABODETABEK_AREAS),
  category: z.enum(BUSINESS_CATEGORIES),
  provider: z.enum(["osm", "google"]).optional().default("osm"),
  limit: z.number().int().min(5).max(100).optional().default(40),
});

export const POST = withAdminGuard(
  async (request: NextRequest) => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Body request harus berupa JSON yang valid." },
        { status: 400 }
      );
    }

    const parsed = searchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parameter pencarian tidak valid.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { area, category, provider, limit } = parsed.data;
    let activeProvider: SearchProvider = provider;

    try {
      let rawResults: DiscoveredBusiness[];

      if (activeProvider === "google") {
        const googleApiKey = (await getSetting("GOOGLE_PLACES_API_KEY")).trim();
        if (!googleApiKey) {
          return NextResponse.json(
            {
              error:
                "GOOGLE_PLACES_API_KEY belum dikonfigurasi di Settings. Silakan gunakan OpenStreetMap Overpass atau atur API key terlebih dahulu.",
            },
            { status: 400 }
          );
        }
        rawResults = await discoverFromGooglePlaces(
          googleApiKey,
          area,
          category,
          limit
        );
      } else {
        activeProvider = "osm";
        rawResults = await discoverFromOverpass(area, category, limit);
      }

      const seenInBatch = new Set<string>();
      const uniqueBatch: DiscoveredBusiness[] = [];
      for (const item of rawResults) {
        const key = normalizeDedupeKey(item.businessName, item.city);
        if (seenInBatch.has(key)) continue;
        seenInBatch.add(key);
        uniqueBatch.push(item);
        if (uniqueBatch.length >= limit) break;
      }

      const existingLeads = await prisma.outreachLead.findMany({
        where: { city: { equals: area, mode: "insensitive" } },
        select: { businessName: true, city: true },
      });

      const existingKeys = new Set<string>(
        existingLeads.map((lead) =>
          normalizeDedupeKey(lead.businessName, lead.city || area)
        )
      );

      const toInsert = uniqueBatch.filter(
        (item) =>
          !existingKeys.has(normalizeDedupeKey(item.businessName, item.city))
      );

      if (toInsert.length > 0) {
        await prisma.outreachLead.createMany({
          data: toInsert.map((item) => ({
            businessName: item.businessName,
            category: item.category,
            city: item.city,
            address: item.address,
            phone: item.phone,
            email: item.email,
            website: item.website,
            source: item.source,
            emailStatus: "PENDING",
          })),
        });
      }

      const updatedLeads = await prisma.outreachLead.findMany({
        where: { city: { equals: area, mode: "insensitive" } },
        orderBy: { createdAt: "desc" },
        take: 200,
      });

      return NextResponse.json({
        ok: true,
        providerUsed: activeProvider,
        area,
        category,
        found: uniqueBatch.length,
        saved: toInsert.length,
        skippedDuplicates: uniqueBatch.length - toInsert.length,
        withEmailInNew: toInsert.filter((i) => Boolean(i.email)).length,
        leads: updatedLeads.map(serializeOutreachLead),
      });
    } catch (err) {
      const safeMsg =
        err instanceof Error
          ? redactSecrets(err.message)
          : "Terjadi kesalahan saat mencari bisnis Jabodetabek.";
      console.error("[leads-finder/search] POST error:", safeMsg);
      return NextResponse.json({ error: safeMsg }, { status: 502 });
    }
  },
  {
    unauthorizedMessage: "Unauthorized. Silakan login sebagai admin.",
    rateLimit: {
      namespace: "admin-leads-search",
      limit: 15,
      windowMs: 10 * 60 * 1000,
      errorMessage:
        "Batas pencarian leads tercapai. Silakan tunggu beberapa menit sebelum mencari lagi.",
    },
  }
);
