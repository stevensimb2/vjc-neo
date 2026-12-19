import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSetting, redactSecrets } from "@/lib/settings";
import { sanitizeHttpUrl } from "@/lib/url-safety";
import {
  AREA_BOUNDING_BOXES,
  BUSINESS_CATEGORIES,
  CATEGORY_QUERY_CONFIG,
  isValidEmailAddress,
  JABODETABEK_AREAS,
  normalizeDedupeKey,
  type BusinessCategory,
  type JabodetabekArea,
  type SearchProvider,
} from "@/components/leads-finder/constants";

const searchRequestSchema = z.object({
  area: z.enum(JABODETABEK_AREAS),
  category: z.enum(BUSINESS_CATEGORIES),
  provider: z.enum(["osm", "google"]).optional().default("osm"),
  limit: z.number().int().min(5).max(100).optional().default(40),
});

interface DiscoveredBusiness {
  businessName: string;
  category: BusinessCategory;
  city: JabodetabekArea;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  source: string;
}

interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

interface GooglePlacesNewPlace {
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
}

interface GooglePlacesNewResponse {
  places?: GooglePlacesNewPlace[];
}

interface GooglePlacesLegacyResult {
  name?: string;
  formatted_address?: string;
}

interface GooglePlacesLegacyResponse {
  status?: string;
  results?: GooglePlacesLegacyResult[];
  error_message?: string;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

function extractEmail(tags: Record<string, string>): string | null {
  const raw = tags["email"] || tags["contact:email"] || "";
  if (!raw) return null;
  const candidates = raw.split(/[;,]/).map((item) => item.trim());
  const valid = candidates.find((item) => isValidEmailAddress(item));
  return valid || null;
}

function extractWebsite(tags: Record<string, string>): string | null {
  const raw = (
    tags["website"] ||
    tags["contact:website"] ||
    tags["url"] ||
    ""
  ).trim();
  if (!raw) return null;
  const first = raw.split(/[;,]/)[0]?.trim() || "";
  const safe = sanitizeHttpUrl(first);
  return safe ? safe.slice(0, 500) : null;
}

function truncateField(value: string | null | undefined, max: number): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function extractPhone(tags: Record<string, string>): string | null {
  const raw = (
    tags["phone"] ||
    tags["contact:phone"] ||
    tags["mobile"] ||
    tags["contact:mobile"] ||
    ""
  ).trim();
  if (!raw) return null;
  return raw.split(/[;]/)[0]?.trim() || null;
}

function extractAddress(
  tags: Record<string, string>,
  fallbackCity: string
): string | null {
  if (tags["addr:full"]?.trim()) {
    return tags["addr:full"].trim();
  }
  const streetPart = [tags["addr:street"], tags["addr:housenumber"]]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(" ");
  const parts = [
    streetPart,
    tags["addr:subdistrict"],
    tags["addr:district"],
    tags["addr:city"] || fallbackCity,
    tags["addr:postcode"],
  ]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v));

  if (parts.length <= 1 && !streetPart) {
    return null;
  }
  return parts.join(", ");
}

function buildOverpassQuery(
  area: JabodetabekArea,
  category: BusinessCategory,
  limit: number
): string {
  if (
    !Object.prototype.hasOwnProperty.call(AREA_BOUNDING_BOXES, area) ||
    !Object.prototype.hasOwnProperty.call(CATEGORY_QUERY_CONFIG, category)
  ) {
    throw new Error("Parameter area atau kategori pencarian tidak valid.");
  }
  const bbox = AREA_BOUNDING_BOXES[area];
  if (
    !Number.isFinite(bbox.south) ||
    !Number.isFinite(bbox.west) ||
    !Number.isFinite(bbox.north) ||
    !Number.isFinite(bbox.east)
  ) {
    throw new Error("Koordinat bounding box tidak valid.");
  }
  const bboxStr = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  const filters = CATEGORY_QUERY_CONFIG[category].osmFilters;
  const outLimit = Math.min(Math.max(Math.trunc(limit) * 2, 40), 120);

  const clauses = filters.flatMap((filter) => [
    `  node${filter}["name"](${bboxStr});`,
    `  way${filter}["name"](${bboxStr});`,
  ]);

  return `[out:json][timeout:25];\n(\n${clauses.join("\n")}\n);\nout center tags ${outLimit};`;
}

async function discoverFromOverpass(
  area: JabodetabekArea,
  category: BusinessCategory,
  limit: number
): Promise<DiscoveredBusiness[]> {
  const query = buildOverpassQuery(area, category, limit);
  let lastError = "Gagal menghubungi Overpass API.";

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "User-Agent":
            "VensJayaComputindo-LeadFinder/1.0 (+https://vensjayacomputindo.com)",
        },
        body: new URLSearchParams({ data: query }).toString(),
        signal: AbortSignal.timeout(28_000),
      });

      if (!response.ok) {
        lastError = `Overpass API mengembalikan status ${response.status}.`;
        continue;
      }

      const data = (await response.json()) as OverpassResponse;
      const elements = data.elements ?? [];
      const discovered: DiscoveredBusiness[] = [];

      for (const el of elements) {
        const tags = el.tags;
        const name = truncateField(tags?.["name"], 200);
        if (!tags || !name) continue;

        discovered.push({
          businessName: name,
          category,
          city: area,
          address: truncateField(extractAddress(tags, area), 500),
          phone: truncateField(extractPhone(tags), 60),
          email: truncateField(extractEmail(tags), 254),
          website: extractWebsite(tags),
          source: "osm-overpass",
        });
      }

      return discovered.slice(0, limit * 2);
    } catch (err) {
      lastError =
        err instanceof Error
          ? `Overpass API error: ${err.message}`
          : "Timeout saat mengakses Overpass API.";
    }
  }

  throw new Error(lastError);
}

async function discoverFromGooglePlaces(
  apiKey: string,
  area: JabodetabekArea,
  category: BusinessCategory,
  limit: number
): Promise<DiscoveredBusiness[]> {
  if (/[\r\n]/.test(apiKey)) {
    throw new Error("Format GOOGLE_PLACES_API_KEY tidak valid.");
  }

  const queryText = `${CATEGORY_QUERY_CONFIG[category].googleQuery} ${area}`;

  try {
    const newApiRes = await fetch(
      "https://places.googleapis.com/v1/places:searchText",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri",
        },
        body: JSON.stringify({
          textQuery: queryText,
          languageCode: "id",
          regionCode: "ID",
          maxResultCount: Math.min(limit, 20),
        }),
        redirect: "error",
        signal: AbortSignal.timeout(20_000),
      }
    );

    if (newApiRes.ok) {
      const payload = (await newApiRes.json()) as GooglePlacesNewResponse;
      return (payload.places ?? [])
        .map((place): DiscoveredBusiness | null => {
          const name = truncateField(place.displayName?.text, 200);
          if (!name) return null;
          const safeWebsite = sanitizeHttpUrl(place.websiteUri);
          return {
            businessName: name,
            category,
            city: area,
            address: truncateField(place.formattedAddress, 500),
            phone: truncateField(
              place.internationalPhoneNumber || place.nationalPhoneNumber,
              60
            ),
            email: null,
            website: safeWebsite ? safeWebsite.slice(0, 500) : null,
            source: "google-places",
          };
        })
        .filter((item): item is DiscoveredBusiness => item !== null);
    }

    // Fallback to legacy Text Search API if the key is configured for legacy endpoint
    const legacyUrl = new URL(
      "https://maps.googleapis.com/maps/api/place/textsearch/json"
    );
    legacyUrl.searchParams.set("query", queryText);
    legacyUrl.searchParams.set("language", "id");
    legacyUrl.searchParams.set("region", "id");
    legacyUrl.searchParams.set("key", apiKey);

    const legacyRes = await fetch(legacyUrl.toString(), {
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!legacyRes.ok) {
      throw new Error(
        `Google Places API mengembalikan status ${legacyRes.status}.`
      );
    }

    const legacyData = (await legacyRes.json()) as GooglePlacesLegacyResponse;
    if (
      legacyData.status &&
      legacyData.status !== "OK" &&
      legacyData.status !== "ZERO_RESULTS"
    ) {
      throw new Error(
        redactSecrets(
          legacyData.error_message ||
            `Google Places API status: ${legacyData.status}`,
          [apiKey]
        )
      );
    }

    return (legacyData.results ?? [])
      .slice(0, limit)
      .map((item): DiscoveredBusiness | null => {
        const name = truncateField(item.name, 200);
        if (!name) return null;
        return {
          businessName: name,
          category,
          city: area,
          address: truncateField(item.formatted_address, 500),
          phone: null,
          email: null,
          website: null,
          source: "google-places",
        };
      })
      .filter((item): item is DiscoveredBusiness => item !== null);
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? redactSecrets(err.message, [apiKey])
        : "Gagal menghubungi Google Places API.";
    throw new Error(safeMsg);
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Silakan login sebagai admin." },
      { status: 401 }
    );
  }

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

    // Deduplicate within provider results by normalized businessName + city
    const seenInBatch = new Set<string>();
    const uniqueBatch: DiscoveredBusiness[] = [];
    for (const item of rawResults) {
      const key = normalizeDedupeKey(item.businessName, item.city);
      if (seenInBatch.has(key)) continue;
      seenInBatch.add(key);
      uniqueBatch.push(item);
      if (uniqueBatch.length >= limit) break;
    }

    // Check existing leads in DB for this city to deduplicate by businessName + city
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
      (item) => !existingKeys.has(normalizeDedupeKey(item.businessName, item.city))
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
      leads: updatedLeads.map((lead) => ({
        id: lead.id,
        businessName: lead.businessName,
        category: lead.category,
        city: lead.city,
        address: lead.address,
        phone: lead.phone,
        email: lead.email,
        website: lead.website,
        source: lead.source,
        emailStatus: lead.emailStatus,
        lastEmailedAt: lead.lastEmailedAt
          ? lead.lastEmailedAt.toISOString()
          : null,
        createdAt: lead.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? redactSecrets(err.message)
        : "Terjadi kesalahan saat mencari bisnis Jabodetabek.";
    console.error("[leads-finder/search] POST error:", safeMsg);
    return NextResponse.json(
      {
        error: safeMsg,
      },
      { status: 502 }
    );
  }
}
