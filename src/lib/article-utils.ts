import type { Article } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const faqItemSchema = z.object({
  question: z.string().trim().min(1).max(500),
  answer: z.string().trim().min(1).max(2000),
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
    .replace(/https?:\/\/[^\s)>\]]+/g, " ")
    .replace(/[#>*_`|~[\]()\-]/g, " ")
    .trim();
  if (!stripped) return 0;
  return stripped
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9\u00C0-\u024F]/.test(token)).length;
}

export function validateFaqJsonString(raw?: string | null): string | null {
  if (!raw || !raw.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Format faqJson harus berupa JSON array yang valid.");
  }
  const checked = z.array(faqItemSchema).safeParse(parsed);
  if (!checked.success) {
    throw new Error("Setiap item FAQ harus memiliki question dan answer.");
  }
  return checked.data.length > 0 ? JSON.stringify(checked.data) : null;
}

export async function ensureUniqueSlug(
  input: string,
  excludeId?: string
): Promise<string> {
  const base = slugify(input);
  const existing = await prisma.article.findFirst({
    where: excludeId
      ? {
          slug: base,
          id: { not: excludeId },
        }
      : { slug: base },
    select: { id: true },
  });
  if (!existing) return base;

  let suffix = 2;
  while (suffix <= 50) {
    const candidate = `${base}-${suffix}`;
    const conflict = await prisma.article.findFirst({
      where: excludeId
        ? {
            slug: candidate,
            id: { not: excludeId },
          }
        : { slug: candidate },
      select: { id: true },
    });
    if (!conflict) return candidate;
    suffix += 1;
  }
  return `${base}-${Date.now()}`;
}

export function serializeArticle(article: Article) {
  return {
    ...article,
    wordCount: countWords(article.contentMarkdown),
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  };
}
