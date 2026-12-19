"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Globe, HelpCircle, MapPin, Tag, X } from "lucide-react";

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface AdminArticleItem {
  id: string;
  slug: string;
  title: string;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  category: string | null;
  contentMarkdown: string;
  faqJson: string | null;
  status: "DRAFT" | "PUBLISHED";
  targetArea: string | null;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export function parseFaqEntries(faqJson: string | null): FaqEntry[] {
  if (!faqJson || !faqJson.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(faqJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is FaqEntry =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as { question?: unknown }).question === "string" &&
          typeof (item as { answer?: unknown }).answer === "string"
      )
      .map((item) => ({
        question: item.question,
        answer: item.answer,
      }));
  } catch {
    return [];
  }
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="mt-6 mb-3 text-xl font-bold text-[#0F172A]">{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-2.5 text-lg font-bold text-[#1B0D8E]">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-4 mb-2 text-base font-semibold text-[#0F172A]">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-sm leading-relaxed text-slate-700">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm text-slate-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-4 border-[#0EA5E9] bg-slate-50 px-4 py-2 text-sm italic text-slate-700">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-slate-100 text-[#0F172A]">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="border-b border-slate-200 px-3 py-2 font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-slate-100 px-3 py-2 text-slate-700">
      {children}
    </td>
  ),
  a: ({ href, children }) => {
    const trimmed = typeof href === "string" ? href.trim() : "";
    const safeHref =
      trimmed &&
      (/^(https?:|mailto:|tel:|#)/i.test(trimmed) || /^\/(?!\/)/.test(trimmed))
        ? trimmed
        : undefined;
    if (!safeHref) {
      return <span className="font-semibold text-[#1B0D8E]">{children}</span>;
    }
    const isExternal = /^https?:\/\//i.test(safeHref);
    return (
      <a
        href={safeHref}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="font-semibold text-[#1B0D8E] underline hover:text-[#0EA5E9]"
      >
        {children}
      </a>
    );
  },
  strong: ({ children }) => (
    <strong className="font-semibold text-[#0F172A]">{children}</strong>
  ),
  code: ({ children }) => (
    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-[#1B0D8E]">
      {children}
    </code>
  ),
};

interface ArticlePreviewModalProps {
  article: AdminArticleItem;
  onClose: () => void;
  onEdit: (article: AdminArticleItem) => void;
}

export default function ArticlePreviewModal({
  article,
  onClose,
  onEdit,
}: ArticlePreviewModalProps) {
  const faqItems = parseFaqEntries(article.faqJson);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-preview-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  article.status === "PUBLISHED"
                    ? "bg-[#10B981]/15 text-[#065F46]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {article.status}
              </span>
              {article.category && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1B0D8E]/10 px-2.5 py-0.5 text-[#1B0D8E]">
                  <Tag className="h-3 w-3" />
                  {article.category}
                </span>
              )}
              {article.targetArea && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0EA5E9]/10 px-2.5 py-0.5 text-[#0369A1]">
                  <MapPin className="h-3 w-3" />
                  {article.targetArea}
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                {article.wordCount.toLocaleString("id-ID")} kata
              </span>
            </div>
            <h1
              id="article-preview-title"
              className="text-xl font-bold text-[#0F172A]"
            >
              {article.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* SEO Snippet Box */}
          <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Globe className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span>Pratinjau SEO Metadata</span>
            </div>
            <p className="text-xs text-[#10B981]">/artikel/{article.slug}</p>
            <p className="mt-1 text-sm font-semibold text-[#1B0D8E]">
              {article.metaTitle || article.title}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {article.metaDescription || "Belum ada meta description."}
            </p>
            {article.keywords && (
              <p className="mt-2 text-[11px] text-slate-500">
                <span className="font-semibold">Keywords:</span>{" "}
                {article.keywords}
              </p>
            )}
          </div>

          {/* Markdown Content */}
          <div className="max-w-none">
            <ReactMarkdown
              skipHtml
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {article.contentMarkdown}
            </ReactMarkdown>
          </div>

          {/* FAQ Section */}
          {faqItems.length > 0 && (
            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <HelpCircle className="h-4 w-4 text-[#1B0D8E]" />
                <span>FAQ ({faqItems.length} Pertanyaan)</span>
              </div>
              <div className="space-y-3">
                {faqItems.map((faq, idx) => (
                  <div
                    key={`${faq.question}-${idx}`}
                    className="rounded-lg border border-slate-200 bg-white p-3.5"
                  >
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {faq.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={() => onEdit(article)}
            className="rounded-lg bg-[#1B0D8E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#160A75]"
          >
            Edit Artikel
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
