import { ArticleStatus, type Article } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TopicSeed {
  keyword: string;
  category: string;
  targetArea: string;
}

export interface GeneratedArticlePayload {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  category: string;
  targetArea: string;
  contentMarkdown: string;
  faqJson: string;
}

export interface GenerateArticleOptions {
  seedKeyword?: string;
  targetArea?: string;
  category?: string;
  status?: ArticleStatus;
}

export interface GeneratedArticleResult {
  article: Article;
  wordCount: number;
  chosenTopic: TopicSeed;
}

export const HIGH_INTENT_CCTV_TOPICS: readonly TopicSeed[] = [
  {
    keyword: "jasa pasang CCTV rumah Jabodetabek bergaransi",
    category: "CCTV Rumah",
    targetArea: "Jabodetabek",
  },
  {
    keyword: "harga paket pasang CCTV 4 kamera Jakarta",
    category: "Paket CCTV",
    targetArea: "Jakarta",
  },
  {
    keyword: "harga paket pasang CCTV 8 kamera Bekasi",
    category: "Paket CCTV",
    targetArea: "Bekasi",
  },
  {
    keyword: "jasa pasang CCTV kantor profesional Jakarta Selatan",
    category: "CCTV Kantor",
    targetArea: "Jakarta Selatan",
  },
  {
    keyword: "jasa instalasi CCTV gudang dan logistik Tangerang",
    category: "CCTV Gudang",
    targetArea: "Tangerang",
  },
  {
    keyword: "jasa pasang CCTV pabrik kawasan industri Bekasi",
    category: "CCTV Pabrik",
    targetArea: "Bekasi",
  },
  {
    keyword: "paket pasang CCTV 16 kamera untuk gedung dan ruko",
    category: "Paket CCTV",
    targetArea: "Jabodetabek",
  },
  {
    keyword: "jasa pasang CCTV toko dan minimarket Depok",
    category: "CCTV Ritel",
    targetArea: "Depok",
  },
  {
    keyword: "jasa pasang CCTV ruko 3 lantai Tangerang Selatan",
    category: "CCTV Ritel",
    targetArea: "Tangerang Selatan",
  },
  {
    keyword: "jasa pasang CCTV perumahan dan cluster Bogor",
    category: "CCTV Perumahan",
    targetArea: "Bogor",
  },
  {
    keyword: "jasa pasang CCTV sekolah dan kampus Bandung",
    category: "CCTV Institusi",
    targetArea: "Bandung",
  },
  {
    keyword: "jasa pasang CCTV masjid dan rumah ibadah Surabaya",
    category: "CCTV Institusi",
    targetArea: "Surabaya",
  },
  {
    keyword: "perbandingan IP Camera vs CCTV Analog HD untuk bisnis",
    category: "Panduan CCTV",
    targetArea: "Indonesia",
  },
  {
    keyword: "keunggulan CCTV ColorVu night vision warna malam hari",
    category: "Panduan CCTV",
    targetArea: "Indonesia",
  },
  {
    keyword: "cara memilih NVR dan kapasitas harddisk backup rekaman CCTV",
    category: "Panduan CCTV",
    targetArea: "Indonesia",
  },
  {
    keyword: "jasa service dan maintenance CCTV Jakarta Barat",
    category: "Maintenance CCTV",
    targetArea: "Jakarta Barat",
  },
  {
    keyword: "jasa perbaikan CCTV mati dan setting online di HP",
    category: "Maintenance CCTV",
    targetArea: "Jabodetabek",
  },
  {
    keyword: "jasa pasang access control pintu dan mesin absensi kantor",
    category: "Access Control",
    targetArea: "Jakarta",
  },
  {
    keyword: "jasa instalasi sistem alarm keamanan rumah dan toko",
    category: "Sistem Alarm",
    targetArea: "Jabodetabek",
  },
  {
    keyword: "tips menentukan titik pemasangan CCTV rumah anti blind spot",
    category: "Panduan CCTV",
    targetArea: "Indonesia",
  },
  {
    keyword: "jasa pasang CCTV cafe dan restoran Bandung",
    category: "CCTV Ritel",
    targetArea: "Bandung",
  },
  {
    keyword: "jasa pasang CCTV parkiran dan gerbang perumahan Semarang",
    category: "CCTV Perumahan",
    targetArea: "Semarang",
  },
  {
    keyword: "estimasi biaya pasang CCTV wireless vs kabel LAN PoE",
    category: "Paket CCTV",
    targetArea: "Indonesia",
  },
  {
    keyword: "rekomendasi kamera CCTV outdoor tahan air dan panas Surabaya",
    category: "Panduan CCTV",
    targetArea: "Surabaya",
  },
  {
    keyword: "jasa pasang CCTV apotek dan klinik Jakarta Timur",
    category: "CCTV Komersial",
    targetArea: "Jakarta Timur",
  },
  {
    keyword: "jasa upgrade CCTV lama ke sistem IP Camera 4K Depok",
    category: "Maintenance CCTV",
    targetArea: "Depok",
  },
];

const FALLBACK_ROTATION_AREAS = [
  "Jakarta",
  "Tangerang",
  "Bekasi",
  "Depok",
  "Bogor",
  "Bandung",
  "Surabaya",
  "Semarang",
  "Jabodetabek",
];

const faqItemSchema = z.object({
  question: z.string().trim().min(5),
  answer: z.string().trim().min(10),
});

const llmOutputSchema = z.object({
  title: z.string().trim().min(10),
  slug: z.string().trim().optional(),
  metaTitle: z.string().trim().min(10),
  metaDescription: z.string().trim().min(30),
  keywords: z.union([z.string(), z.array(z.string())]),
  category: z.string().trim().min(2),
  targetArea: z.string().trim().min(2),
  contentMarkdown: z.string().trim().min(300),
  faqJson: z.union([z.array(faqItemSchema), z.string()]),
});

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned.slice(0, 96).replace(/-+$/g, "") || `artikel-cctv-${Date.now()}`;
}

export function countWords(markdown: string): number {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|~[\]()\-]/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .trim();
  if (!stripped) return 0;
  return stripped.split(/\s+/).filter(Boolean).length;
}

function buildChatCompletionsEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Respon AI tidak mengandung objek JSON yang valid.");
  }
  return candidate.slice(firstBrace, lastBrace + 1);
}

function normalizeFaqJson(rawFaq: FaqItem[] | string): string {
  let items: unknown = rawFaq;
  if (typeof rawFaq === "string") {
    try {
      items = JSON.parse(rawFaq);
    } catch {
      throw new Error("Format faqJson dari AI bukan JSON array yang valid.");
    }
  }
  const parsed = z.array(faqItemSchema).min(1).safeParse(items);
  if (!parsed.success) {
    throw new Error("Struktur faqJson harus berupa array { question, answer }.");
  }
  return JSON.stringify(parsed.data);
}

function normalizeKeywords(rawKeywords: string | string[]): string {
  if (Array.isArray(rawKeywords)) {
    return rawKeywords
      .map((item) => item.trim())
      .filter(Boolean)
      .join(", ");
  }
  return rawKeywords
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .join(", ");
}

async function selectTopic(options?: GenerateArticleOptions): Promise<TopicSeed> {
  const customKeyword = options?.seedKeyword?.trim();
  if (customKeyword) {
    return {
      keyword: customKeyword,
      category: options?.category?.trim() || "Sistem Keamanan",
      targetArea: options?.targetArea?.trim() || "Jabodetabek",
    };
  }

  const existing = await prisma.article.findMany({
    select: { slug: true, title: true },
  });
  const haystack = existing
    .map((a) => `${a.slug} ${a.title}`.toLowerCase())
    .join(" | ");

  const unused = HIGH_INTENT_CCTV_TOPICS.find((topic) => {
    const coreWords = topic.keyword
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const matches = coreWords.filter((w) => haystack.includes(w));
    return matches.length < Math.max(3, Math.ceil(coreWords.length * 0.7));
  });

  if (unused) {
    return {
      keyword: unused.keyword,
      category: options?.category?.trim() || unused.category,
      targetArea: options?.targetArea?.trim() || unused.targetArea,
    };
  }

  const base =
    HIGH_INTENT_CCTV_TOPICS[existing.length % HIGH_INTENT_CCTV_TOPICS.length];
  const area =
    options?.targetArea?.trim() ||
    FALLBACK_ROTATION_AREAS[existing.length % FALLBACK_ROTATION_AREAS.length];
  const year = new Date().getFullYear();

  return {
    keyword: `${base.keyword} terbaru ${year} di ${area}`,
    category: options?.category?.trim() || base.category,
    targetArea: area,
  };
}

async function ensureUniqueSlug(rawSlug: string): Promise<string> {
  const baseSlug = slugify(rawSlug);
  const existing = await prisma.article.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  if (!existing) return baseSlug;

  let suffix = 2;
  while (suffix <= 50) {
    const candidate = `${baseSlug}-${suffix}`;
    const conflict = await prisma.article.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!conflict) return candidate;
    suffix += 1;
  }

  return `${baseSlug}-${Date.now()}`;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
  };
}

export async function generateSeoArticle(
  options?: GenerateArticleOptions
): Promise<{
  payload: GeneratedArticlePayload;
  wordCount: number;
  chosenTopic: TopicSeed;
}> {
  const [baseUrl, apiKey, configuredModel, businessName, businessPhone, businessWa] =
    await Promise.all([
      getSetting("FREELLM_BASE_URL"),
      getSetting("FREELLM_API_KEY"),
      getSetting("FREELLM_MODEL"),
      getSetting("BUSINESS_NAME"),
      getSetting("BUSINESS_PHONE"),
      getSetting("BUSINESS_WHATSAPP"),
    ]);

  if (!baseUrl.trim()) {
    throw new Error(
      "FREELLM_BASE_URL belum dikonfigurasi. Silakan atur di halaman Pengaturan."
    );
  }
  if (!apiKey.trim()) {
    throw new Error(
      "FREELLM_API_KEY belum dikonfigurasi. Silakan atur di halaman Pengaturan."
    );
  }

  const model = configuredModel.trim() || "auto";
  const brandName = businessName.trim() || "Vens Jaya Computindo";
  const phone = businessPhone.trim() || "+62 851 7303 8819";
  const waNumber = businessWa.trim() || "6285173038819";
  const waLink = `https://wa.me/${waNumber.replace(/[^0-9]/g, "")}`;

  const chosenTopic = await selectTopic(options);
  const endpoint = buildChatCompletionsEndpoint(baseUrl);

  const systemPrompt = [
    `Anda adalah penulis konten SEO senior dan spesialis sistem keamanan CCTV berbahasa Indonesia untuk ${brandName} (VJC).`,
    `Tugas Anda: hasilkan satu artikel SEO & GEO lengkap berkualitas tinggi yang menjawab niat pencarian (search intent) pengguna Indonesia secara alami, informatif, dan meyakinkan.`,
    `ATURAN KETAT OUTPUT: Kembalikan HANYA SATU objek JSON valid tanpa teks pembuka, tanpa penjelasan tambahan, dan tanpa markdown code fence.`,
    `Kunci JSON wajib:`,
    `- title (string): Judul artikel menarik & mengandung keyword utama.`,
    `- slug (string): Slug URL lowercase dengan tanda hubung (tanpa spasi/simbol).`,
    `- metaTitle (string): 50-65 karakter, optimal untuk CTR Google.`,
    `- metaDescription (string): 130-160 karakter, persuasive dan mengandung keyword.`,
    `- keywords (string): 6-10 kata kunci relevan dipisahkan koma.`,
    `- category (string): Kategori artikel singkat.`,
    `- targetArea (string): Area layanan target.`,
    `- contentMarkdown (string): Artikel lengkap berbahasa Indonesia alami dengan PANJANG MINIMAL 1.200 KATA (targetkan 1.400-1.800 kata). Gunakan heading ## dan ### (JANGAN gunakan # H1 di dalam contentMarkdown), poin-poin praktis, tabel perbandingan atau estimasi paket dalam format Markdown, alur instalasi profesional, serta CTA konsultasi. Sebutkan secara alami brand "${brandName}" (VJC) dan kontak telepon/WhatsApp "${phone}" dengan tautan [${phone}](${waLink}).`,
    `- faqJson (array): 4-6 objek FAQ dalam format [{"question": "...", "answer": "..."}].`,
  ].join("\n");

  const userPrompt = [
    `Buat artikel SEO lengkap berdasarkan informasi berikut:`,
    `- Topik / Seed Keyword: ${chosenTopic.keyword}`,
    `- Kategori: ${chosenTopic.category}`,
    `- Target Area: ${chosenTopic.targetArea}`,
    `- Nama Perusahaan: ${brandName} (VJC)`,
    `- Telepon / WhatsApp: ${phone} (${waLink})`,
    ``,
    `Pastikan contentMarkdown benar-benar mendalam (>= 1.200 kata), tidak berulang-ulang, menggunakan Bahasa Indonesia yang natural dan profesional, serta mengembalikan JSON valid dengan semua 9 kunci wajib.`,
  ].join("\n");

  const baseBody = {
    model,
    temperature: 0.7,
    max_tokens: 4500,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  };

  const sendRequest = async (includeResponseFormat: boolean) => {
    const body = includeResponseFormat
      ? { ...baseBody, response_format: { type: "json_object" } }
      : baseBody;

    return fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
  };

  let response = await sendRequest(true);

  if (!response.ok && (response.status === 400 || response.status === 422)) {
    const errText = await response.text().catch(() => "");
    if (/response_format|json_object/i.test(errText)) {
      response = await sendRequest(false);
    } else {
      throw new Error(
        `API AI mengembalikan error (${response.status}): ${errText.slice(0, 300)}`
      );
    }
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `API AI mengembalikan error (${response.status}): ${errText.slice(0, 300)}`
    );
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    const apiErr = data.error?.message;
    throw new Error(
      apiErr
        ? `Gagal mendapatkan konten dari AI: ${apiErr}`
        : "Respon AI kosong atau tidak sesuai format OpenAI chat/completions."
    );
  }

  const jsonText = extractJsonObject(content);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonText);
  } catch {
    throw new Error("Output AI bukan JSON valid. Silakan coba generate ulang.");
  }

  const validated = llmOutputSchema.safeParse(parsedJson);
  if (!validated.success) {
    const issues = validated.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Struktur JSON artikel tidak lengkap: ${issues}`);
  }

  const output = validated.data;
  const faqJson = normalizeFaqJson(output.faqJson);
  const keywords = normalizeKeywords(output.keywords);
  const uniqueSlug = await ensureUniqueSlug(output.slug || output.title);
  const wordCount = countWords(output.contentMarkdown);

  return {
    payload: {
      title: output.title,
      slug: uniqueSlug,
      metaTitle: output.metaTitle.slice(0, 120),
      metaDescription: output.metaDescription.slice(0, 320),
      keywords,
      category: output.category || chosenTopic.category,
      targetArea: output.targetArea || chosenTopic.targetArea,
      contentMarkdown: output.contentMarkdown,
      faqJson,
    },
    wordCount,
    chosenTopic,
  };
}

export async function generateAndSaveArticle(
  options?: GenerateArticleOptions
): Promise<GeneratedArticleResult> {
  const { payload, wordCount, chosenTopic } = await generateSeoArticle(options);
  const status = options?.status ?? ArticleStatus.DRAFT;

  const article = await prisma.article.create({
    data: {
      slug: payload.slug,
      title: payload.title,
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      keywords: payload.keywords,
      category: payload.category,
      targetArea: payload.targetArea,
      contentMarkdown: payload.contentMarkdown,
      faqJson: payload.faqJson,
      status,
    },
  });

  return {
    article,
    wordCount,
    chosenTopic,
  };
}
