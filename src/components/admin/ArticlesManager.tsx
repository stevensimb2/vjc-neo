"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SEO_KEYWORDS } from "@/data/seo-keywords";
import { SERVICE_AREAS } from "@/data/service-areas";
import ArticleEditorModal from "@/components/admin/ArticleEditorModal";
import ArticlePreviewModal, {
  type AdminArticleItem,
} from "@/components/admin/ArticlePreviewModal";

interface ArticlesManagerProps {
  initialArticles: AdminArticleItem[];
  initialCounts: {
    total: number;
    published: number;
    draft: number;
  };
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function ArticlesManager({
  initialArticles,
  initialCounts,
}: ArticlesManagerProps) {
  const [articles, setArticles] = useState<AdminArticleItem[]>(initialArticles);
  const [counts, setCounts] = useState(initialCounts);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">(
    "ALL"
  );
  const [searchInput, setSearchInput] = useState("");
  const [loadingList, setLoadingList] = useState(false);

  // Auto-Fill & Generate state
  const [selectedKeywordId, setSelectedKeywordId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [seedKeyword, setSeedKeyword] = useState("");
  const [targetArea, setTargetArea] = useState("");
  const [autoPublish, setAutoPublish] = useState(false);
  const [generating, setGenerating] = useState(false);

  const groupedKeywords = useMemo(() => {
    const groups = new Map<string, typeof SEO_KEYWORDS>();
    for (const item of SEO_KEYWORDS) {
      const existing = groups.get(item.category);
      if (existing) existing.push(item);
      else groups.set(item.category, [item]);
    }
    return Array.from(groups.entries());
  }, []);

  const serviceAreaNames = useMemo(
    () => [...SERVICE_AREAS.map((area) => area.name), "Jabodetabek"],
    []
  );

  function handleSelectKeywordPreset(keywordId: string) {
    setSelectedKeywordId(keywordId);
    if (!keywordId) {
      setSeedKeyword("");
      setSelectedCategory("");
      return;
    }
    const found = SEO_KEYWORDS.find((item) => item.id === keywordId);
    if (found) {
      setSeedKeyword(found.keyword);
      setSelectedCategory(found.category);
      setTargetArea(found.targetArea || "");
    }
  }

  function handleRandomHighPriorityKeyword() {
    const highPriority = SEO_KEYWORDS.filter((item) => item.priority === "high");
    const pool = highPriority.length > 0 ? highPriority : SEO_KEYWORDS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setSelectedKeywordId(picked.id);
      setSeedKeyword(picked.keyword);
      setSelectedCategory(picked.category);
      setTargetArea(picked.targetArea || "");
    }
  }

  // Notices & row actions
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Modals
  const [previewArticle, setPreviewArticle] = useState<AdminArticleItem | null>(
    null
  );
  const [editingArticle, setEditingArticle] = useState<AdminArticleItem | null>(
    null
  );
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function fetchArticles(
    nextStatus: "ALL" | "PUBLISHED" | "DRAFT",
    q: string
  ) {
    setLoadingList(true);
    try {
      const params = new URLSearchParams();
      if (nextStatus !== "ALL") params.set("status", nextStatus);
      if (q.trim()) params.set("q", q.trim());

      const response = await fetch(`/api/admin/articles?${params.toString()}`);
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        articles?: AdminArticleItem[];
        counts?: { total: number; published: number; draft: number };
      };

      if (!response.ok || !data.articles) {
        setNotice({
          type: "error",
          text: data.error || "Gagal memuat daftar artikel.",
        });
        return;
      }

      setArticles(data.articles);
      if (data.counts) setCounts(data.counts);
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi gagal saat memuat daftar artikel.",
      });
    } finally {
      setLoadingList(false);
    }
  }

  async function handleAutoGenerate() {
    setGenerating(true);
    setNotice(null);

    try {
      const response = await fetch("/api/admin/articles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seedKeyword: seedKeyword.trim() || undefined,
          targetArea: targetArea.trim() || undefined,
          category: selectedCategory.trim() || undefined,
          autoPublish,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        article?: AdminArticleItem;
        wordCount?: number;
      };

      if (!response.ok || !data.ok || !data.article) {
        setNotice({
          type: "error",
          text:
            data.error ||
            "Gagal generate artikel AI. Periksa pengaturan FreeLLMAPI Anda.",
        });
        return;
      }

      const created = data.article;
      setArticles((prev) => [created, ...prev]);
      setCounts((prev) => ({
        total: prev.total + 1,
        published:
          prev.published + (created.status === "PUBLISHED" ? 1 : 0),
        draft: prev.draft + (created.status === "DRAFT" ? 1 : 0),
      }));
      setSelectedKeywordId("");
      setSelectedCategory("");
      setSeedKeyword("");
      setPreviewArticle(created);
      setNotice({
        type: "success",
        text: `Artikel "${created.title}" berhasil dibuat (${(
          data.wordCount ?? created.wordCount
        ).toLocaleString("id-ID")} kata, status: ${created.status}).`,
      });
    } catch {
      setNotice({
        type: "error",
        text: "Gagal terhubung ke server AI atau waktu tunggu habis.",
      });
    } finally {
      setGenerating(false);
    }
  }

  async function handleTogglePublish(article: AdminArticleItem) {
    const nextStatus =
      article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setTogglingId(article.id);
    setNotice(null);

    try {
      const response = await fetch(`/api/admin/articles/${article.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        article?: AdminArticleItem;
      };

      if (!response.ok || !data.ok || !data.article) {
        setNotice({
          type: "error",
          text: data.error || "Gagal memperbarui status publikasi.",
        });
        return;
      }

      setArticles((prev) => {
        const mapped = prev.map((item) =>
          item.id === article.id ? data.article! : item
        );
        if (statusFilter !== "ALL") {
          return mapped.filter((item) => item.status === statusFilter);
        }
        return mapped;
      });

      setCounts((prev) => ({
        ...prev,
        published:
          nextStatus === "PUBLISHED"
            ? prev.published + 1
            : Math.max(0, prev.published - 1),
        draft:
          nextStatus === "DRAFT"
            ? prev.draft + 1
            : Math.max(0, prev.draft - 1),
      }));

      setNotice({
        type: "success",
        text:
          nextStatus === "PUBLISHED"
            ? `Artikel "${article.title}" sekarang PUBLISHED.`
            : `Artikel "${article.title}" dikembalikan ke DRAFT.`,
      });
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi gagal saat mengubah status artikel.",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(article: AdminArticleItem) {
    const confirmed = window.confirm(
      `Hapus artikel "${article.title}" secara permanen?`
    );
    if (!confirmed) return;

    setDeletingId(article.id);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/articles/${article.id}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal menghapus artikel.",
        });
        return;
      }

      setArticles((prev) => prev.filter((item) => item.id !== article.id));
      setCounts((prev) => ({
        total: Math.max(0, prev.total - 1),
        published:
          article.status === "PUBLISHED"
            ? Math.max(0, prev.published - 1)
            : prev.published,
        draft:
          article.status === "DRAFT"
            ? Math.max(0, prev.draft - 1)
            : prev.draft,
      }));
      setNotice({
        type: "success",
        text: `Artikel "${article.title}" berhasil dihapus.`,
      });
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi gagal saat menghapus artikel.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  function handleSavedArticle(saved: AdminArticleItem, isNew: boolean) {
    if (isNew) {
      setArticles((prev) => [saved, ...prev]);
      setCounts((prev) => ({
        total: prev.total + 1,
        published: prev.published + (saved.status === "PUBLISHED" ? 1 : 0),
        draft: prev.draft + (saved.status === "DRAFT" ? 1 : 0),
      }));
      setNotice({
        type: "success",
        text: `Artikel "${saved.title}" berhasil dibuat.`,
      });
    } else {
      const previous = articles.find((a) => a.id === saved.id);
      setArticles((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      if (previous && previous.status !== saved.status) {
        setCounts((prev) => ({
          ...prev,
          published:
            saved.status === "PUBLISHED"
              ? prev.published + 1
              : Math.max(0, prev.published - 1),
          draft:
            saved.status === "DRAFT"
              ? prev.draft + 1
              : Math.max(0, prev.draft - 1),
        }));
      }
      setNotice({
        type: "success",
        text: `Perubahan pada "${saved.title}" berhasil disimpan.`,
      });
    }

    setEditingArticle(null);
    setShowCreateModal(false);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void fetchArticles(statusFilter, searchInput);
  }

  function handleFilterTab(nextStatus: "ALL" | "PUBLISHED" | "DRAFT") {
    setStatusFilter(nextStatus);
    void fetchArticles(nextStatus, searchInput);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            AI Article Generator & SEO CMS
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Buat artikel SEO berbahasa Indonesia (1.200+ kata) secara otomatis dengan AI atau kelola manual.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Artikel Manual</span>
        </button>
      </div>

      {/* Auto-Fill All & Generate Hero Card */}
      <section className="rounded-2xl border border-[#1B0D8E]/20 bg-gradient-to-br from-[#0F172A] via-[#15184F] to-[#1B0D8E] p-6 text-white shadow-lg">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#0EA5E9]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold">
              Mode &ldquo;Auto-Fill All & Generate&rdquo;
            </h2>
            <p className="text-xs text-slate-300">
              Satu klik otomatis memilih topik CCTV/keamanan ber-intent tinggi, mengisi judul, slug, meta SEO, konten 1.200+ kata, dan FAQ JSON.
            </p>
          </div>
        </div>

        <div className="mb-3 grid gap-3 md:grid-cols-12">
          <div className="md:col-span-9">
            <label
              htmlFor="ai-keyword-preset"
              className="mb-1 block text-[11px] font-semibold text-slate-200"
            >
              Pilih Preset Keyword SEO ({SEO_KEYWORDS.length} topik riset VJC)
            </label>
            <select
              id="ai-keyword-preset"
              value={selectedKeywordId}
              onChange={(e) => handleSelectKeywordPreset(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-[#15184F] px-3 py-2 text-xs text-white outline-none focus:border-[#0EA5E9]"
            >
              <option value="">
                Auto-Pilih AI (Topik Prioritas Tinggi Belum Ditulis)
              </option>
              {groupedKeywords.map(([category, items]) => (
                <optgroup key={category} label={category}>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.priority.toUpperCase()}] {item.keyword}
                      {item.targetArea ? ` — ${item.targetArea}` : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end md:col-span-3">
            <button
              type="button"
              onClick={handleRandomHighPriorityKeyword}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Acak Keyword</span>
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="ai-seed-keyword"
              className="mb-1 block text-[11px] font-semibold text-slate-200"
            >
              Seed Keyword Kustom (opsional)
            </label>
            <input
              id="ai-seed-keyword"
              type="text"
              value={seedKeyword}
              onChange={(e) => {
                setSeedKeyword(e.target.value);
                setSelectedKeywordId("");
              }}
              placeholder="Kosongkan agar AI pilih otomatis..."
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 outline-none focus:border-[#0EA5E9] focus:bg-white/15"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="ai-target-area"
              className="mb-1 block text-[11px] font-semibold text-slate-200"
            >
              Target Area (opsional)
            </label>
            <input
              id="ai-target-area"
              type="text"
              list="vjc-service-areas"
              value={targetArea}
              onChange={(e) => setTargetArea(e.target.value)}
              placeholder="Contoh: Tangerang"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 outline-none focus:border-[#0EA5E9] focus:bg-white/15"
            />
            <datalist id="vjc-service-areas">
              {serviceAreaNames.map((area) => (
                <option key={area} value={area} />
              ))}
            </datalist>
          </div>

          <div className="flex flex-col justify-end md:col-span-4">
            <button
              type="button"
              onClick={handleAutoGenerate}
              disabled={generating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menulis Artikel AI (30-90 dtk)...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Auto-Fill All & Generate</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={autoPublish}
              onChange={(e) => setAutoPublish(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-[#10B981]"
            />
            <span>Langsung publikasikan (PUBLISHED) setelah selesai dibuat</span>
          </label>
          <span>
            Endpoint cron harian:{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#0EA5E9]">
              POST /api/admin/articles/auto-cron
            </code>
          </span>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#0F172A]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: "ALL", label: "Semua", count: counts.total },
              { value: "PUBLISHED", label: "Published", count: counts.published },
              { value: "DRAFT", label: "Draft", count: counts.draft },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleFilterTab(tab.value)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? "border-[#1B0D8E] bg-[#1B0D8E] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  statusFilter === tab.value
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 lg:w-80">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari judul, slug, area..."
              className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-xs text-[#0F172A] outline-none focus:border-[#1B0D8E] focus:ring-2 focus:ring-[#1B0D8E]/15"
            />
          </div>
          <button
            type="submit"
            disabled={loadingList}
            className="rounded-lg bg-[#1B0D8E] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#160A75] disabled:opacity-60"
          >
            {loadingList ? "..." : "Cari"}
          </button>
        </form>
      </div>

      {/* Articles Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {articles.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
            Belum ada artikel. Klik &ldquo;Auto-Fill All & Generate&rdquo; untuk membuat artikel SEO pertama Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 pr-3 font-semibold">Judul & Slug</th>
                  <th className="pb-2.5 pr-3 font-semibold">Kategori / Area</th>
                  <th className="pb-2.5 pr-3 font-semibold">Jumlah Kata</th>
                  <th className="pb-2.5 pr-3 font-semibold">Status</th>
                  <th className="pb-2.5 pr-3 font-semibold">Diperbarui</th>
                  <th className="pb-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-slate-50/70">
                    <td className="max-w-sm py-3 pr-3">
                      <p className="font-semibold text-[#0F172A] line-clamp-1">
                        {article.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                        /{article.slug}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      <p>{article.category || "-"}</p>
                      <p className="text-[11px] text-slate-400">
                        {article.targetArea || "-"}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`font-semibold ${
                          article.wordCount >= 1200
                            ? "text-[#065F46]"
                            : "text-amber-700"
                        }`}
                      >
                        {article.wordCount.toLocaleString("id-ID")} kata
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          article.status === "PUBLISHED"
                            ? "bg-[#10B981]/15 text-[#065F46]"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-500">
                      {formatDate(article.updatedAt)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewArticle(article)}
                          title="Pratinjau"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#0EA5E9] hover:text-[#0369A1]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingArticle(article)}
                          title="Edit"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(article)}
                          disabled={togglingId === article.id}
                          title={
                            article.status === "PUBLISHED"
                              ? "Unpublish ke Draft"
                              : "Publikasikan"
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition disabled:opacity-50 ${
                            article.status === "PUBLISHED"
                              ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              : "border-[#10B981]/40 bg-[#10B981]/10 text-[#065F46] hover:bg-[#10B981]/20"
                          }`}
                        >
                          {togglingId === article.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Globe className="h-3 w-3" />
                          )}
                          <span>
                            {article.status === "PUBLISHED"
                              ? "Unpublish"
                              : "Publish"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(article)}
                          disabled={deletingId === article.id}
                          title="Hapus"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        >
                          {deletingId === article.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewArticle && (
        <ArticlePreviewModal
          article={previewArticle}
          onClose={() => setPreviewArticle(null)}
          onEdit={(item) => {
            setPreviewArticle(null);
            setEditingArticle(item);
          }}
        />
      )}

      {/* Edit / Create Modal */}
      {(editingArticle || showCreateModal) && (
        <ArticleEditorModal
          article={editingArticle}
          onClose={() => {
            setEditingArticle(null);
            setShowCreateModal(false);
          }}
          onSaved={handleSavedArticle}
        />
      )}
    </div>
  );
}
