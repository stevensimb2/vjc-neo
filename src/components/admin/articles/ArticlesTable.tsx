"use client";

import { Eye, Globe, Loader2, Pencil, Trash2 } from "lucide-react";
import type { AdminArticleItem } from "@/components/admin/ArticlePreviewModal";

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

interface ArticlesTableProps {
  articles: AdminArticleItem[];
  togglingId: string | null;
  deletingId: string | null;
  onPreview: (article: AdminArticleItem) => void;
  onEdit: (article: AdminArticleItem) => void;
  onTogglePublish: (article: AdminArticleItem) => void;
  onDelete: (article: AdminArticleItem) => void;
}

export function ArticlesTable({
  articles,
  togglingId,
  deletingId,
  onPreview,
  onEdit,
  onTogglePublish,
  onDelete,
}: ArticlesTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {articles.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
          Belum ada artikel. Klik &ldquo;Auto-Fill All & Generate&rdquo; untuk
          membuat artikel SEO pertama Anda.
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
                    <p className="line-clamp-1 font-semibold text-[#0F172A]">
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
                        onClick={() => onPreview(article)}
                        title="Pratinjau"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#0EA5E9] hover:text-[#0369A1]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(article)}
                        title="Edit"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePublish(article)}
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
                        onClick={() => onDelete(article)}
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
  );
}
