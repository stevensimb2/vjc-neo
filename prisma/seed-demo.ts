/**
 * Demo seed for Vens Jaya Computindo (VJC) — dev environment only.
 *
 * Run: npx tsx prisma/seed-demo.ts
 *
 * SAFE by design (prisma-safe skill):
 * - No db push / reset / drop / truncate / delete.
 * - Idempotent: skips a model if its target row count already exists.
 * - Only uses typed Prisma `createMany` inserts.
 */
import { config as loadEnv } from "dotenv";
loadEnv();

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const now = Date.now();
const daysAgo = (d: number, hour = 10) =>
  new Date(now - d * 86_400_000 + (hour - 10) * 3_600_000);

// ---------------------------------------------------------------------------
// 1. CustomerLeads — 15 realistic Indonesian leads (varied UTM sources)
// ---------------------------------------------------------------------------
type LeadRow = [
  name: string,
  phone: string,
  email: string | null,
  city: string | null,
  propertyType: string | null,
  message: string | null,
  source: string | null,
  utmSource: string | null,
  utmMedium: string | null,
  utmCampaign: string | null,
  status: string,
  ageDays: number,
];

const customerLeads: LeadRow[] = [
  ["Budi Hartono", "+62 812-9876-1101", "budi.hartono@gmail.com", "Jakarta Timur", "Gudang", "Mau pasang 8 kamera di gudang logistik, budget sekitar 15 jt.", "form-website", "google", "cpc", "cctv-gudang-jakarta", "NEW", 1],
  ["Sri Wahyuni", "+62 813-1122-3344", "sriwahyuni@yahoo.com", "Bekasi", "Ruko", "Ruko 2 lantai di Grand Wisata, butuh CCTV cash counter.", "whatsapp", "instagram", "social", "promo-dek-2026", "CONTACTED", 2],
  ["Andi Prasetyo", "+62 821-5566-7788", null, "Bogor", "Kantor", "Kantor cabang 3 lantai, mau akses kontrol + CCTV.", "referral", null, null, null, "NEW", 3],
  ["Dewi Lestari", "+62 857-9900-1212", "dewi.lestari@kliniksehat.id", "Tangerang Selatan", "Klinik", "Klinik gigi 2 unit, butuh rekaman retensi 90 hari.", "form-website", "google", "organic", null, "CONTACTED", 4],
  ["Rudi Santoso", "+62 811-8899-2233", "rudi.snt@gmail.com", "Depok", "Sekolah", "Sekolah dasar, 12 kamera untuk koridor dan gerbang.", "phone", null, null, null, "NEW", 5],
  ["Fitri Handayani", "+62 819-3344-5566", "fitri@cafehokaido.id", "Jakarta Selatan", "Restoran", "Kafe 80 kursi, mau kamera dapur anti-uap.", "form-website", "instagram", "paid-social", "cctv-kafe", "CONTACTED", 6],
  ["Hendra Wijaya", "+62 812-7788-9900", "hendra@ptmurnidaya.co.id", "Bekasi", "Pabrik", "Pabrik garmen, butuh CCTV area produksi + ANPR gerbang.", "form-website", "google", "cpc", "cctv-pabrik-bekasi", "NEW", 7],
  ["Lina Marlina", "+62 813-2233-4455", "lina.m@gmail.com", "Tangerang", "Perumahan", "Cluster 120 unit, panitia mau presentasi paket fase 1.", "email", null, null, null, "CONTACTED", 8],
  ["Joko Susilo", "+62 821-1234-0987", "joko.susilo@gmail.com", "Jakarta Barat", "Ruko", "Toko elektronik, 6 kamera + monitor 32 inch.", "whatsapp", "tiktok", "social", "tiktok-ads", "NEW", 9],
  ["Maya Sari", "+62 858-4455-6677", "maya.sari@rsasihmedika.co.id", "Bogor", "Klinik", "RS 40 bed, proyek CCTV seluruh lantai.", "referral", null, null, null, "NEGOTIATION", 12],
  ["Agus Salim", "+62 812-6677-8899", "agus.salim@gmail.com", "Depok", "Kantor", "Startup 20 orang, co-working, 4 kamera saja dulu.", "form-website", "google", "organic", null, "NEW", 14],
  ["Ratna Dewi", "+62 819-5566-7788", "ratna.dewi@sekolahbina.id", "Jakarta Utara", "Sekolah", "Kampus SMK, 20 kamera + server room camera.", "form-website", "bing", "cpc", "cctv-sekolah", "CONTACTED", 18],
  ["Dodi Kurniawan", "+62 811-4433-2211", null, "Tangerang", "Pabrik", "Cold storage, kamera tahan dingin + area loading dock.", "phone", null, null, null, "NEW", 21],
  ["Nur Aini", "+62 812-9900-1122", "nur.aini@gmail.com", "Bekasi", "Perumahan", "Cluster 60 unit, budget iuran Rp25 rb/unit/bln.", "whatsapp", "google", "referral", null, "CONTACTED", 25],
  ["Eko Purnomo", "+62 813-7766-5544", "eko.purnomo@logistikprima.co.id", "Jakarta Timur", "Gudang", "3PL 5 gudang, kontrak maintenance tahunan.", "form-website", "google", "cpc", "cctv-logistik-2026", "NEGOTIATION", 29],
];

// ---------------------------------------------------------------------------
// 2. AnalyticsEvents — 50 page views incl. AI/search/social referrers
// ---------------------------------------------------------------------------
type EventRow = [
  path: string,
  referrer: string | null,
  utmSource: string | null,
  utmMedium: string | null,
  utmCampaign: string | null,
  userAgent: string | null,
  ageDays: number,
];

const UA_CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const UA_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const UA_CHATGPT = "Mozilla/5.0 (compatible; ChatGPT-User/0.1; +https://openai.com/bot)";
const UA_PERPLEXITY = "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/)";
const UA_GPTBOT = "Mozilla/5.0 (compatible; GPTBot/1.0; +https://openai.com/gptbot)";
const UA_GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const analyticsEvents: EventRow[] = [
  ["/", "https://www.google.com/", "google", "organic", null, UA_CHROME, 0],
  ["/jasa-pasang-cctv", "https://www.google.com/", "google", "organic", null, UA_SAFARI, 0],
  ["/harga-paket-cctv", "https://www.google.com/", "google", "cpc", "paket-cctv-2026", UA_CHROME, 0],
  ["/jasa-pasang-cctv-gudang", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 0],
  ["/jasa-pasang-cctv-pabrik", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 0],
  ["/artikel/keuntungan-cctv-anpr", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 1],
  ["/", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 1],
  ["/kontak", null, null, null, null, UA_SAFARI, 1],
  ["/jasa-pasang-cctv-ruko", "https://www.google.com/", "google", "organic", null, UA_CHROME, 2],
  ["/jasa-pasang-cctv-sekolah", "https://www.google.com/", "google", "cpc", "cctv-sekolah-jabodetabek", UA_CHROME, 2],
  ["/jasa-pasang-cctv-klinik", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 2],
  ["/", "https://www.instagram.com/reel/CxYz123/", "instagram", "social", "reel-cctv", UA_SAFARI, 3],
  ["/harga-paket-cctv", "https://www.instagram.com/", "instagram", "social", "story-promo", UA_SAFARI, 3],
  ["/jasa-pasang-cctv", null, null, null, null, UA_SAFARI, 3],
  ["/artikel/maintenance-cctv-berkala", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 4],
  ["/", "https://www.bing.com/", "bing", "organic", null, UA_CHROME, 4],
  ["/jasa-pasang-cctv-restoran", "https://www.google.com/", "google", "organic", null, UA_SAFARI, 4],
  ["/jasa-pasang-cctv-perumahan", "https://www.google.com/", "google", "cpc", "cluster-cctv", UA_CHROME, 5],
  ["/kontak", null, null, null, null, UA_SAFARI, 5],
  ["/artikel/berapa-harga-cctv-2026", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 5],
  ["/", "https://duckduckgo.com/", "duckduckgo", "organic", null, UA_CHROME, 6],
  ["/jasa-pasang-cctv-kantor", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 6],
  ["/harga-paket-cctv", "https://www.google.com/", "google", "organic", null, UA_CHROME, 6],
  ["/jasa-pasang-cctv-gudang", "https://www.google.com/", "google", "cpc", "cctv-gudang-jakarta", UA_CHROME, 7],
  ["/", "https://www.instagram.com/p/CwT9876/", "instagram", "social", null, UA_SAFARI, 7],
  ["/artikel/cctv-anpr-gerbang", "https://www.google.com/", "google", "organic", null, UA_CHROME, 8],
  ["/jasa-pasang-cctv", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 8],
  ["/kontak", "https://www.google.com/", "google", "organic", null, UA_SAFARI, 8],
  ["/", null, null, null, null, UA_CHROME, 9],
  ["/jasa-pasang-cctv-pabrik", "https://www.bing.com/", "bing", "organic", null, UA_CHROME, 9],
  ["/harga-paket-cctv", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 9],
  ["/artikel/rekomendasi-cctv-gudang", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 10],
  ["/jasa-pasang-cctv-sekolah", "https://www.google.com/", "google", "organic", null, UA_CHROME, 10],
  ["/", "https://www.instagram.com/", "instagram", "social", "reel-cctv", UA_SAFARI, 11],
  ["/jasa-pasang-cctv-klinik", "https://www.google.com/", "google", "cpc", "cctv-klinik", UA_CHROME, 11],
  ["/kontak", null, null, null, null, UA_SAFARI, 11],
  ["/artikel/cctv-wifi-vs-wired", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 12],
  ["/jasa-pasang-cctv-ruko", "https://www.google.com/", "google", "organic", null, UA_SAFARI, 12],
  ["/", "https://chatgpt.com/", null, null, null, UA_GPTBOT, 13],
  ["/jasa-pasang-cctv-gudang", "https://chatgpt.com/", null, null, null, UA_GPTBOT, 13],
  ["/harga-paket-cctv", "https://www.google.com/", "google", "organic", null, UA_CHROME, 14],
  ["/artikel/paket-cctv-4-kamera", "https://www.google.com/", "google", "organic", null, UA_CHROME, 14],
  ["/jasa-pasang-cctv-perumahan", "https://www.perplexity.ai/", null, null, null, UA_PERPLEXITY, 15],
  ["/", null, null, null, null, UA_SAFARI, 15],
  ["/jasa-pasang-cctv", "https://www.google.com/", "google", "cpc", "brand-defense", UA_CHROME, 16],
  ["/artikel/faq-pasang-cctv-jabodetabek", "https://chatgpt.com/", null, null, null, UA_CHATGPT, 16],
  ["/kontak", "https://www.instagram.com/", "instagram", "social", null, UA_SAFARI, 17],
  ["/jasa-pasang-cctv-restoran", "https://www.google.com/", "google", "organic", null, UA_CHROME, 18],
  ["/", "https://www.google.com/", "google", "organic", null, UA_GOOGLEBOT, 19],
  ["/jasa-pasang-cctv-gudang", "https://www.google.com/", "google", "organic", null, UA_GOOGLEBOT, 20],
  ["/harga-paket-cctv", "https://www.google.com/", "google", "organic", null, UA_GOOGLEBOT, 21],
  ["/artikel/jenis-kamera-cctv", "https://www.bing.com/", "bing", "organic", null, UA_CHROME, 22],
];

// ---------------------------------------------------------------------------
// 3. OutreachLeads — 10 Jabodetabek B2B prospects
// ---------------------------------------------------------------------------
type OutreachRow = [
  businessName: string,
  category: string | null,
  city: string | null,
  address: string | null,
  phone: string | null,
  email: string | null,
  website: string | null,
  source: string | null,
  emailStatus: "PENDING" | "SENT" | "FAILED",
  ageDays: number,
];

const outreachLeads: OutreachRow[] = [
  ["PT Logam Prima Nusantara (Gudang)", "Gudang/Logistik", "Bekasi", "Jl. Pahlawan No. 88, Cikarang Barat, Bekasi", "+62 21-8990-1234", "ops@logampriam.co.id", "logampriam.co.id", "google-places", "PENDING", 1],
  ["Klinik Keluarga Sehat", "Klinik/RS", "Tangerang Selatan", "Jl. Pajajaran No. 12, Pamulang, Tangerang Selatan", "+62 21-7400-2345", "info@klinikkeluargasehat.id", null, "google-places", "SENT", 3],
  ["Sekolah Bina Insan Cerdas", "Sekolah", "Depok", "Jl. Margonda Raya No. 210, Depok", "+62 21-7788-3456", "sekretariat@bina-insan.sch.id", "bina-insan.sch.id", "manual", "PENDING", 2],
  ["Cafe Kopi Kenangan", "Restoran/Kafe", "Jakarta Selatan", "Jl. Kemang Raya No. 45, Mampang, Jakarta Selatan", "+62 811-1234-5678", "owner@kopikenangan.id", "kopikenangan.id", "instagram", "SENT", 4],
  ["PT Garmen Nusantara Textile", "Pabrik", "Bekasi", "KEK Tanjung Priok, Blok Industri D2, Bekasi", "+62 21-8890-4567", "hrd@gn-textile.co.id", "gn-textile.co.id", "referral", "PENDING", 5],
  ["Ruko Elektronik Maju", "Ruko/Toko", "Jakarta Barat", "Grand Galaxy Park Blok C-17, Bekasi", "+62 812-9988-7766", "majuelektro@gmail.com", null, "manual", "FAILED", 6],
  ["Perum Cluster Griya Asri", "Perumahan/Cluster", "Tangerang", "Jl. Raya Serpong KM 8, Tangerang", "+62 21-5366-5678", "panitia@griyaasri.id", null, "referral", "PENDING", 7],
  ["Kantor Akuntan & Co", "Kantor", "Bogor", "Jl. Sholeh Iskandar No. 55, Cibinong, Bogor", "+62 251-822-6789", "admin@akuntanco.id", "akuntanco.id", "google-places", "SENT", 8],
  ["Warung Steak & Grill House", "Restoran/Kafe", "Jakarta Timur", "Jl. Raya Kalimalang No. 201, Jatisampurna, Jakarta Timur", "+62 813-2211-0099", "steakgrillhouse@gmail.com", null, "instagram", "PENDING", 9],
  ["PT Gudang Kargo Indonesia", "Gudang/Logistik", "Jakarta Utara", "Kawasan Pelabuhan Tanjung Priok, Jakarta Utara", "+62 21-6540-7890", "ops@gudangkargo.id", "gudangkargo.id", "google-places", "SENT", 10],
];

// ---------------------------------------------------------------------------
// Idempotent insert helper
// ---------------------------------------------------------------------------
async function seedIfAbsent<T>(
  label: string,
  target: number,
  count: () => Promise<number>,
  insert: () => Promise<{ count: number }>
): Promise<void> {
  const existing = await count();
  if (existing >= target) {
    console.log(`[skip] ${label}: ${existing} rows already present (target ${target}).`);
    return;
  }
  const result = await insert();
  console.log(
    `[done] ${label}: inserted ${result.count} rows (existing ${existing}, total ${existing + result.count}).`
  );
}

async function main(): Promise<void> {
  console.log("Seeding demo data for VJC (safe, idempotent, inserts only).\n");

  await seedIfAbsent(
    "CustomerLead (15)",
    15,
    () => prisma.customerLead.count(),
    async () =>
      prisma.customerLead.createMany({
        data: customerLeads.map(
          ([name, phone, email, city, propertyType, message, source, utmSource, utmMedium, utmCampaign, status, ageDays]) => ({
            name,
            phone,
            email,
            city,
            propertyType,
            message,
            source,
            utmSource,
            utmMedium,
            utmCampaign,
            status,
            createdAt: daysAgo(ageDays),
          })
        ),
      })
  );

  await seedIfAbsent(
    "AnalyticsEvent (50)",
    50,
    () => prisma.analyticsEvent.count(),
    async () =>
      prisma.analyticsEvent.createMany({
        data: analyticsEvents.map(
          ([path, referrer, utmSource, utmMedium, utmCampaign, userAgent, ageDays]) => ({
            eventType: "page_view",
            path,
            referrer,
            utmSource,
            utmMedium,
            utmCampaign,
            userAgent,
            createdAt: daysAgo(ageDays),
          })
        ),
      })
  );

  await seedIfAbsent(
    "OutreachLead (10, Jabodetabek)",
    10,
    () => prisma.outreachLead.count(),
    async () =>
      prisma.outreachLead.createMany({
        data: outreachLeads.map(
          ([businessName, category, city, address, phone, email, website, source, emailStatus, ageDays]) => ({
            businessName,
            category,
            city,
            address,
            phone,
            email,
            website,
            source,
            emailStatus,
            lastEmailedAt: emailStatus === "PENDING" ? null : daysAgo(ageDays - 1),
            createdAt: daysAgo(ageDays),
          })
        ),
      })
  );

  console.log("\nSeed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
