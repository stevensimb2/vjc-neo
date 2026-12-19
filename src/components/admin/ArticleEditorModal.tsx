"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Save, Trash2, Wand2, X } from "lucide-react";
import {
  parseFaqEntries,
  type AdminArticleItem,
  type FaqEntry,
} from "@/components/admin/ArticlePreviewModal";

interface ArticleEditorModalProps {
  article: AdminArticleItem | null;
  onClose: () => void;
  onSaved: (saved: AdminArticleItem, isNew: boolean) => void;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function countWordsClient(text: string): number {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|~[\]()\-]/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export default function ArticleEditorModal({
  article,
  onClose,
  onSaved,
}: ArticleEditorModalProps) {
  const isEditing = Boolean(article);

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">(
    article?.status ?? "DRAFT"
  );
  const [category, setCategory] = useState(article?.category ?? "");
  const [targetArea, setTargetArea] = useState(article?.targetArea ?? "");
  const [metaTitle, setMetaTitle] = useState(article?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    article?.metaDescription ?? ""
  );
  const [keywords, setKeywords] = useState(article?.keywords ?? "");
  const [contentMarkdown, setContentMarkdown] = useState(
    article?.contentMarkdown ?? ""
  );
  const [faqs, setFaqs] = useState<FaqEntry[]>(() =>
    parseFaqEntries(article?.faqJson ?? null)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const liveWordCount = countWordsClient(contentMarkdown);

  function addFaqRow() {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  }

  function updateFaqRow(index: number, field: keyof FaqEntry, value: string) {
    setFaqs((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removeFaqRow(index: number) {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const cleanedFaqs = faqs
        .map((item) => ({
          question: item.question.trim(),
          answer: item.answer.trim(),
        }))
        .filter((item) => item.question.length > 0 && item.answer.length > 0);

      const payload = {
        title: title.trim(),
        slug: slug.trim() || toSlug(title),
        status,
        category: category.trim() || null,
        targetArea: targetArea.trim() || null,
        metaTitle: metaTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        keywords: keywords.trim() || null,
        contentMarkdown,
        faqJson: cleanedFaqs.length > 0 ? JSON.stringify(cleanedFaqs) : null,
      };

      const url = article
        ? `/api/admin/articles/${article.id}`
        : "/api/admin/articles";
      const method = article ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        article?: AdminArticleItem;
      };

      if (!response.ok || !data.ok || !data.article) {
        setError(data.error || "Gagal menyimpan artikel.");
        return;
      }

      onSaved(data.article, !isEditing);
    } catch {
      setError("Koneksi gagal saat menyimpan artikel.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-editor-title"
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="article-editor-title"
            className="text-lg font-bold text-[#0F172A]"
          >
            {isEditing ? "Edit Artikel SEO" : "Buat Artikel Manual"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="editor-title"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Judul Artikel
              </label>
              <input
                id="editor-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Jasa Pasang CCTV Rumah Jabodetabek Bergaransi"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="editor-slug"
                  className="text-xs font-semibold text-slate-700"
                >
                  Slug URL
                </label>
                <button
                  type="button"
                  onClick={() => setSlug(toSlug(title))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B0D8E] hover:underline"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>Auto-slug</span>
                </button>
              </div>
              <input
                id="editor-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="jasa-pasang-cctv-rumah-jabodetabek"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <label
                htmlFor="editor-status"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Status Publikasi
              </label>
              <select
                id="editor-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "DRAFT" | "PUBLISHED")
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="editor-category"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Kategori
              </label>
              <input
                id="editor-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="CCTV Rumah / Paket CCTV"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <label
                htmlFor="editor-area"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Target Area
              </label>
              <input
                id="editor-area"
                type="text"
                value={targetArea}
                onChange={(e) => setTargetArea(e.target.value)}
                placeholder="Jabodetabek"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="editor-meta-title"
                  className="text-xs font-semibold text-slate-700"
                >
                  Meta Title
                </label>
                <span className="text-[11px] text-slate-400">
                  {metaTitle.length}/65
                </span>
              </div>
              <input
                id="editor-meta-title"
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Jasa Pasang CCTV Rumah | Vens Jaya Computindo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <label
                htmlFor="editor-keywords"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Keywords (pisahkan dengan koma)
              </label>
              <input
                id="editor-keywords"
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="pasang cctv, jasa cctv, vens jaya computindo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div className="md:col-span-2">
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="editor-meta-desc"
                  className="text-xs font-semibold text-slate-700"
                >
                  Meta Description
                </label>
                <span className="text-[11px] text-slate-400">
                  {metaDescription.length}/160
                </span>
              </div>
              <textarea
                id="editor-meta-desc"
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Ringkasan singkat artikel yang menarik klik di hasil pencarian Google..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>
          </div>

          {/* Markdown Body */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="editor-markdown"
                className="text-xs font-semibold text-slate-700"
              >
                Konten Markdown (Bahasa Indonesia)
              </label>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  liveWordCount >= 1200
                    ? "bg-[#10B981]/15 text-[#065F46]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {liveWordCount.toLocaleString("id-ID")} kata
                {liveWordCount >= 1200 ? " (SEO OK)" : " (Target ≥ 1.200)"}
              </span>
            </div>
            <textarea
              id="editor-markdown"
              rows={14}
              required
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              placeholder="## Pendahuluan..."
              className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs leading-relaxed text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>

          {/* FAQ Editor */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#0F172A]">
                  Daftar FAQ (faqJson)
                </p>
                <p className="text-[11px] text-slate-500">
                  Digunakan untuk rich snippet schema.org FAQPage.
                </p>
              </div>
              <button
                type="button"
                onClick={addFaqRow}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1B0D8E] bg-white px-2.5 py-1 text-xs font-semibold text-[#1B0D8E] hover:bg-[#1B0D8E] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah FAQ</span>
              </button>
            </div>

            {faqs.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada item FAQ. Klik &ldquo;Tambah FAQ&rdquo; untuk menambahkan.
              </p>
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500">
                        FAQ #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqRow(index)}
                        className="text-slate-400 hover:text-red-600"
                        aria-label={`Hapus FAQ ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        updateFaqRow(index, "question", e.target.value)
                      }
                      placeholder="Pertanyaan..."
                      className="mb-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E]"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        updateFaqRow(index, "answer", e.target.value)
                      }
                      placeholder="Jawaban lengkap..."
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B0D8E] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#160A75] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{saving ? "Menyimpan..." : "Simpan Artikel"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
