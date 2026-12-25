"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { SEO_KEYWORDS } from "@/data/seo-keywords";
import { SERVICE_AREAS } from "@/data/service-areas";
import ArticleEditorModal from "@/components/admin/ArticleEditorModal";
import ArticlePreviewModal, {
  type AdminArticleItem,
} from "@/components/admin/ArticlePreviewModal";
import { AiGeneratorHeroCard } from "@/components/admin/articles/AiGeneratorHeroCard";
import {
  ArticlesFilterBar,
  type ArticleStatusFilter,
} from "@/components/admin/articles/ArticlesFilterBar";
import { ArticlesTable } from "@/components/admin/articles/ArticlesTable";

interface ArticlesManagerProps {
  initialArticles: AdminArticleItem[];
  initialCounts: {
    total: number;
    published: number;
    draft: number;
  };
}

export default function ArticlesManager({
  initialArticles,
  initialCounts,
}: ArticlesManagerProps) {
  const [articles, setArticles] = useState<AdminArticleItem[]>(initialArticles);
  const [counts, setCounts] = useState(initialCounts);
  const [statusFilter, setStatusFilter] = useState<ArticleStatusFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [loadingList, setLoadingList] = useState(false);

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

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewArticle, setPreviewArticle] = useState<AdminArticleItem | null>(
    null
  );
  const [editingArticle, setEditingArticle] = useState<AdminArticleItem | null>(
    null
  );
  const [showCreateModal, setShowCreateModal] = useState(false);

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

  async function fetchArticles(nextStatus: ArticleStatusFilter, q: string) {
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
        published: prev.published + (created.status === "PUBLISHED" ? 1 : 0),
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

  function handleFilterTab(nextStatus: ArticleStatusFilter) {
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
            Buat artikel SEO berbahasa Indonesia (1.200+ kata) secara otomatis
            dengan AI atau kelola manual.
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

      <AiGeneratorHeroCard
        groupedKeywords={groupedKeywords}
        serviceAreaNames={serviceAreaNames}
        selectedKeywordId={selectedKeywordId}
        onSelectKeywordPreset={handleSelectKeywordPreset}
        onRandomHighPriorityKeyword={handleRandomHighPriorityKeyword}
        seedKeyword={seedKeyword}
        onSeedKeywordChange={(val) => {
          setSeedKeyword(val);
          setSelectedKeywordId("");
        }}
        targetArea={targetArea}
        onTargetAreaChange={setTargetArea}
        autoPublish={autoPublish}
        onAutoPublishChange={setAutoPublish}
        generating={generating}
        onGenerate={() => void handleAutoGenerate()}
      />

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

      <ArticlesFilterBar
        statusFilter={statusFilter}
        counts={counts}
        searchInput={searchInput}
        loadingList={loadingList}
        onFilterTab={handleFilterTab}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
      />

      <ArticlesTable
        articles={articles}
        togglingId={togglingId}
        deletingId={deletingId}
        onPreview={setPreviewArticle}
        onEdit={setEditingArticle}
        onTogglePublish={(article) => void handleTogglePublish(article)}
        onDelete={(article) => void handleDelete(article)}
      />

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
