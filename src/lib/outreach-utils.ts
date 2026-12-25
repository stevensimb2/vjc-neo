import { SERVICE_AREAS } from "@/data/service-areas";

export const JABODETABEK_AREAS = [
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Jakarta Barat",
  "Jakarta Utara",
  "Jakarta Timur",
  "Bogor",
  "Depok",
  "Tangerang",
  "Bekasi",
] as const;

export type JabodetabekArea = (typeof JABODETABEK_AREAS)[number];

export const BUSINESS_CATEGORIES = [
  "Gudang/Logistik",
  "Kantor",
  "Ruko/Toko",
  "Klinik/RS",
  "Sekolah",
  "Restoran/Kafe",
  "Pabrik",
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export interface BoundingBox {
  south: number;
  west: number;
  north: number;
  east: number;
}

const serviceAreaBounds = new Map<string, BoundingBox>(
  SERVICE_AREAS.map((area) => [
    area.name,
    {
      south: area.bounds[0],
      west: area.bounds[1],
      north: area.bounds[2],
      east: area.bounds[3],
    },
  ])
);

export const AREA_BOUNDING_BOXES: Record<JabodetabekArea, BoundingBox> =
  Object.fromEntries(
    JABODETABEK_AREAS.map((areaName) => {
      const bbox = serviceAreaBounds.get(areaName);
      if (!bbox) {
        throw new Error(`Missing SERVICE_AREAS bounds for ${areaName}`);
      }
      return [areaName, bbox];
    })
  ) as Record<JabodetabekArea, BoundingBox>;

export interface CategoryQueryConfig {
  googleQuery: string;
  osmFilters: string[];
}

export const CATEGORY_QUERY_CONFIG: Record<BusinessCategory, CategoryQueryConfig> = {
  "Gudang/Logistik": {
    googleQuery: "gudang logistik",
    osmFilters: [
      '["building"="warehouse"]',
      '["industrial"="warehouse"]',
      '["industrial"="logistics"]',
      '["office"="logistics"]',
    ],
  },
  Kantor: {
    googleQuery: "kantor perusahaan",
    osmFilters: [
      '["office"~"^(company|corporate|it|consulting|financial|insurance|lawyer|accountant|coworking|estate_agent|architect|telecommunication)$"]',
      '["building"="office"]',
    ],
  },
  "Ruko/Toko": {
    googleQuery: "ruko toko",
    osmFilters: ['["shop"]', '["building"="retail"]', '["building"="commercial"]'],
  },
  "Klinik/RS": {
    googleQuery: "klinik rumah sakit",
    osmFilters: [
      '["amenity"~"^(clinic|hospital|doctors|dentist)$"]',
      '["healthcare"~"^(clinic|hospital)$"]',
    ],
  },
  Sekolah: {
    googleQuery: "sekolah",
    osmFilters: ['["amenity"~"^(school|college|university|kindergarten)$"]'],
  },
  "Restoran/Kafe": {
    googleQuery: "restoran kafe",
    osmFilters: ['["amenity"~"^(restaurant|cafe|fast_food)$"]'],
  },
  Pabrik: {
    googleQuery: "pabrik manufaktur",
    osmFilters: [
      '["building"="industrial"]',
      '["industrial"="factory"]',
      '["man_made"="works"]',
    ],
  },
};

export type OutreachEmailStatusType = "PENDING" | "SENT" | "FAILED";
export type SearchProvider = "osm" | "google";

export interface OutreachLeadDTO {
  id: string;
  businessName: string;
  category: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  source: string | null;
  emailStatus: OutreachEmailStatusType;
  lastEmailedAt: string | null;
  createdAt: string;
}

export interface LeadsSummaryStats {
  total: number;
  withEmail: number;
  pending: number;
  sent: number;
  failed: number;
}

export interface OutreachConfigStatus {
  azureConfigured: boolean;
  azureSenderEmail: string;
  googlePlacesConfigured: boolean;
  businessName: string;
  businessPhone: string;
}

export interface EmailTemplateVariables {
  businessName: string;
  city: string;
  senderPhone: string;
}

export const DEFAULT_OUTREACH_TEMPLATE = {
  subject:
    "Penawaran Instalasi CCTV & Sistem Keamanan untuk {{businessName}} — Vens Jaya Computindo",
  body: `Yth. Bapak/Ibu Manajemen {{businessName}},

Perkenalkan, kami dari Vens Jaya Computindo (VJC), penyedia layanan profesional instalasi CCTV, IP Camera, Access Control, dan sistem keamanan terpadu di wilayah Jabodetabek termasuk {{city}}.

Kami melihat kebutuhan keamanan operasional di {{city}} terus meningkat. Untuk membantu melindungi aset, karyawan, dan aktivitas usaha {{businessName}}, kami menawarkan:

- Survei lokasi & konsultasi titik kamera GRATIS di area {{city}}
- Paket CCTV HD & IP Camera bergaransi resmi (Hikvision, Dahua, Uniview, dan lainnya)
- Instalasi rapi oleh teknisi berpengalaman dengan akses pantau real-time via smartphone
- Layanan purna jual & maintenance berkala untuk kebutuhan bisnis/B2B

Apabila Bapak/Ibu berkenan menerima proposal penawaran khusus atau menjadwalkan survei lokasi tanpa biaya, silakan membalas email ini atau menghubungi kami langsung melalui Telepon/WhatsApp di {{senderPhone}}.

Terima kasih atas waktu dan perhatian Bapak/Ibu. Kami sangat menantikan kesempatan untuk bekerja sama dengan {{businessName}}.

Hormat kami,
Tim B2B Sales & Teknis
Vens Jaya Computindo (VJC)
Telepon / WhatsApp: {{senderPhone}}`,
};

export function renderTemplateText(
  template: string,
  variables: EmailTemplateVariables
): string {
  return template
    .replace(/\{\{\s*businessName\s*\}\}/g, () => variables.businessName)
    .replace(/\{\{\s*city\s*\}\}/g, () => variables.city)
    .replace(/\{\{\s*senderPhone\s*\}\}/g, () => variables.senderPhone);
}

export function isValidEmailAddress(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (/[\r\n\u0000-\u001F\u007F]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function normalizeDedupeKey(businessName: string, city: string): string {
  const normName = businessName.trim().toLowerCase().replace(/\s+/g, " ");
  const normCity = city.trim().toLowerCase().replace(/\s+/g, " ");
  return `${normName}::${normCity}`;
}

export function serializeOutreachLead(lead: {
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
