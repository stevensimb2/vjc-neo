import { ArticleStatus, type Article } from "@prisma/client";
import { z } from "zod";
import { SEO_KEYWORDS } from "@/data/seo-keywords";
import { SERVICE_AREAS } from "@/data/service-areas";
import { prisma } from "@/lib/prisma";
import { getSetting, redactSecrets } from "@/lib/settings";
import { assertSafeExternalUrlWithDns } from "@/lib/url-safety";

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

const PRIORITY_ORDER: Record<"high" | "medium" | "low", number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const HIGH_INTENT_CCTV_TOPICS: readonly TopicSeed[] = [...SEO_KEYWORDS]
  .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
  .map((item) => ({
    keyword: item.keyword,
    category: item.category,
    targetArea: item.targetArea || "Jabodetabek",
  }));

const FALLBACK_ROTATION_AREAS = [
  ...SERVICE_AREAS.map((area) => area.name),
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
    const matched = SEO_KEYWORDS.find(
      (item) => item.keyword.toLowerCase() === customKeyword.toLowerCase()
    );
    return {
      keyword: customKeyword,
      category: options?.category?.trim() || matched?.category || "Sistem Keamanan",
      targetArea:
        options?.targetArea?.trim() || matched?.targetArea || "Jabodetabek",
    };
  }

  const existing = await prisma.article.findMany({
    select: { slug: true, title: true, keywords: true },
  });
  const haystack = existing
    .map((a) => `${a.slug} ${a.title} ${a.keywords ?? ""}`.toLowerCase())
    .join(" | ");

  const filterCategory = options?.category?.trim().toLowerCase();
  const filterArea = options?.targetArea?.trim().toLowerCase();
  const filteredPool = HIGH_INTENT_CCTV_TOPICS.filter((topic) => {
    if (filterCategory && topic.category.toLowerCase() !== filterCategory) {
      return false;
    }
    if (filterArea && topic.targetArea.toLowerCase() !== filterArea) {
      return false;
    }
    return true;
  });
  const candidatePool =
    filteredPool.length > 0 ? filteredPool : HIGH_INTENT_CCTV_TOPICS;

  const unused = candidatePool.find((topic) => {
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

  const base = candidatePool[existing.length % candidatePool.length];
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
    finish_reason?: string | null;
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
  const validatedEndpoint = await assertSafeExternalUrlWithDns(endpoint);
  const safeEndpoint = validatedEndpoint.toString();
  const cleanApiKey = apiKey.trim();
  if (/[\r\n]/.test(cleanApiKey)) {
    throw new Error("FREELLM_API_KEY mengandung karakter tidak valid.");
  }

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
    max_tokens: 16384,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  };

  const sendRequest = async (includeResponseFormat: boolean) => {
    const body = includeResponseFormat
      ? { ...baseBody, response_format: { type: "json_object" } }
      : baseBody;

    const res = await fetch(safeEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cleanApiKey}`,
      },
      body: JSON.stringify(body),
      redirect: "manual",
      signal: AbortSignal.timeout(120_000),
    });

    if (res.status >= 300 && res.status < 400) {
      throw new Error(
        "Endpoint AI mengembalikan redirect yang diblokir demi keamanan."
      );
    }

    return res;
  };

  let response: Response;
  try {
    response = await sendRequest(true);
  } catch (err) {
    const msg =
      err instanceof Error
        ? redactSecrets(err.message, [cleanApiKey])
        : "Gagal menghubungi API AI.";
    throw new Error(msg);
  }

  if (!response.ok && (response.status === 400 || response.status === 422)) {
    const errText = await response.text().catch(() => "");
    if (/response_format|json_object/i.test(errText)) {
      try {
        response = await sendRequest(false);
      } catch (err) {
        const msg =
          err instanceof Error
            ? redactSecrets(err.message, [cleanApiKey])
            : "Gagal menghubungi API AI.";
        throw new Error(msg);
      }
    } else {
      throw new Error(
        `API AI mengembalikan error (${response.status}): ${redactSecrets(
          errText.slice(0, 300),
          [cleanApiKey]
        )}`
      );
    }
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `API AI mengembalikan error (${response.status}): ${redactSecrets(
        errText.slice(0, 300),
        [cleanApiKey]
      )}`
    );
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const choice = data.choices?.[0];
  const content = choice?.message?.content;
  if (!content || typeof content !== "string") {
    const apiErr = data.error?.message;
    throw new Error(
      apiErr
        ? `Gagal mendapatkan konten dari AI: ${apiErr}`
        : "Respon AI kosong atau tidak sesuai format OpenAI chat/completions."
    );
  }

  if (choice?.finish_reason === "length") {
    throw new Error(
      "Respon AI terpotong sebelum JSON selesai (finish_reason: length). Silakan coba lagi atau gunakan model dengan batas output lebih besar."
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
