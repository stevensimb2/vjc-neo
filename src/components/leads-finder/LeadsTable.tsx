"use client";

import {
  Building2,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Send,
  X,
} from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  isValidEmailAddress,
  JABODETABEK_AREAS,
  type OutreachConfigStatus,
  type OutreachEmailStatusType,
  type OutreachLeadDTO,
} from "@/lib/outreach-utils";
import { StatusBadge } from "@/components/leads-finder/StatusBadge";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface LeadsTableProps {
  filteredLeads: OutreachLeadDTO[];
  config: OutreachConfigStatus;
  searchText: string;
  onSearchTextChange: (value: string) => void;
  filterCity: string;
  onFilterCityChange: (value: string) => void;
  filterCategory: string;
  onFilterCategoryChange: (value: string) => void;
  filterStatus: string;
  onFilterStatusChange: (value: string) => void;
  filterEmailMode: "all" | "with-email" | "missing-email";
  onFilterEmailModeChange: (
    value: "all" | "with-email" | "missing-email"
  ) => void;
  selectedIds: Set<string>;
  selectedWithEmailCount: number;
  allFilteredSelected: boolean;
  onToggleSelectAllFiltered: () => void;
  onToggleSelectOne: (id: string) => void;
  onSelectAllWithValidEmail: () => void;
  editingId: string | null;
  editingEmailValue: string;
  onEditingEmailValueChange: (value: string) => void;
  savingEmailId: string | null;
  onStartEditingEmail: (lead: OutreachLeadDTO) => void;
  onCancelEditingEmail: () => void;
  onSaveInlineEmail: (leadId: string) => void;
  isSending: boolean;
  sendingSingleId: string | null;
  onSendSelected: () => void;
  onSendSingle: (leadId: string) => void;
}

export function LeadsTable({
  filteredLeads,
  config,
  searchText,
  onSearchTextChange,
  filterCity,
  onFilterCityChange,
  filterCategory,
  onFilterCategoryChange,
  filterStatus,
  onFilterStatusChange,
  filterEmailMode,
  onFilterEmailModeChange,
  selectedIds,
  selectedWithEmailCount,
  allFilteredSelected,
  onToggleSelectAllFiltered,
  onToggleSelectOne,
  onSelectAllWithValidEmail,
  editingId,
  editingEmailValue,
  onEditingEmailValueChange,
  savingEmailId,
  onStartEditingEmail,
  onCancelEditingEmail,
  onSaveInlineEmail,
  isSending,
  sendingSingleId,
  onSendSelected,
  onSendSingle,
}: LeadsTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="space-y-3 border-b border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Daftar Outreach Leads ({filteredLeads.length})
            </h2>
            {selectedIds.size > 0 && (
              <span className="rounded-full bg-[#1B0D8E]/10 px-2.5 py-0.5 text-xs font-semibold text-[#1B0D8E]">
                {selectedIds.size} dipilih ({selectedWithEmailCount} ada email)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSelectAllWithValidEmail}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Pilih yang Ada Email
            </button>
            <button
              type="button"
              onClick={onSendSelected}
              disabled={isSending || selectedIds.size === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Mengirim via Azure...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Kirim Email via Azure
                  {selectedIds.size > 0 ? ` (${selectedIds.size})` : ""}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={searchText}
            onChange={(e) => onSearchTextChange(e.target.value)}
            placeholder="Cari nama, alamat, email, website..."
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1B0D8E] focus:outline-none"
          />
          <select
            value={filterCity}
            onChange={(e) => onFilterCityChange(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none"
          >
            <option value="">Semua Area</option>
            {JABODETABEK_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => onFilterCategoryChange(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none"
          >
            <option value="">Semua Kategori</option>
            {BUSINESS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="PENDING">PENDING</option>
            <option value="SENT">SENT</option>
            <option value="FAILED">FAILED</option>
          </select>
          <select
            value={filterEmailMode}
            onChange={(e) =>
              onFilterEmailModeChange(
                e.target.value as "all" | "with-email" | "missing-email"
              )
            }
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none"
          >
            <option value="all">Semua Kontak</option>
            <option value="with-email">Ada Email</option>
            <option value="missing-email">Belum Ada Email</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={onToggleSelectAllFiltered}
                  aria-label="Pilih semua lead yang tampil"
                  className="h-4 w-4 rounded border-slate-300 text-[#1B0D8E] focus:ring-[#1B0D8E]"
                />
              </th>
              <th className="px-4 py-3">Bisnis &amp; Alamat</th>
              <th className="px-4 py-3">Area / Kategori</th>
              <th className="px-4 py-3">Telepon &amp; Website</th>
              <th className="min-w-[230px] px-4 py-3">Email (Inline Edit)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Terakhir Dikirim</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLeads.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  <Building2 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  Belum ada data lead yang sesuai filter. Klik{" "}
                  <span className="font-semibold text-[#1B0D8E]">
                    Cari Bisnis Jabodetabek
                  </span>{" "}
                  untuk mulai menemukan prospek.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isEditing = editingId === lead.id;
                const isSavingEmail = savingEmailId === lead.id;
                const hasValidEmail = Boolean(
                  lead.email && isValidEmailAddress(lead.email)
                );
                const isRowSending = sendingSingleId === lead.id;

                return (
                  <tr
                    key={lead.id}
                    className={`transition hover:bg-slate-50/80 ${
                      selectedIds.has(lead.id) ? "bg-sky-50/50" : ""
                    }`}
                  >
                    <td className="px-4 py-3 align-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(lead.id)}
                        onChange={() => onToggleSelectOne(lead.id)}
                        aria-label={`Pilih ${lead.businessName}`}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1B0D8E] focus:ring-[#1B0D8E]"
                      />
                    </td>

                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-[#0F172A]">
                        {lead.businessName}
                      </p>
                      {lead.address ? (
                        <p className="mt-0.5 line-clamp-2 max-w-xs text-[11px] text-slate-500">
                          {lead.address}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[11px] italic text-slate-400">
                          Alamat belum tersedia
                        </p>
                      )}
                      {lead.source && (
                        <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          {lead.source}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-1 font-medium text-slate-700">
                        <MapPin className="h-3 w-3 text-[#0EA5E9]" />
                        {lead.city || "—"}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {lead.category || "—"}
                      </p>
                    </td>

                    <td className="space-y-1 px-4 py-3 align-top">
                      {lead.phone ? (
                        <div className="flex items-center gap-1 text-slate-700">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{lead.phone}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                      {lead.website &&
                        /^https?:\/\//i.test(lead.website.trim()) && (
                          <a
                            href={lead.website.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[11px] font-medium text-[#0EA5E9] hover:underline"
                          >
                            <Globe className="h-3 w-3 shrink-0" />
                            <span className="max-w-[160px] truncate">
                              {lead.website.trim().replace(/^https?:\/\//i, "")}
                            </span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="email"
                            value={editingEmailValue}
                            onChange={(e) =>
                              onEditingEmailValueChange(e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                onSaveInlineEmail(lead.id);
                              } else if (e.key === "Escape") {
                                onCancelEditingEmail();
                              }
                            }}
                            placeholder="nama@perusahaan.co.id"
                            autoFocus
                            className="w-44 rounded-md border border-[#1B0D8E] bg-white px-2 py-1 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/20"
                          />
                          <button
                            type="button"
                            onClick={() => onSaveInlineEmail(lead.id)}
                            disabled={isSavingEmail}
                            aria-label="Simpan email"
                            className="rounded-md bg-[#10B981] p-1 text-white hover:bg-emerald-600 disabled:opacity-60"
                          >
                            {isSavingEmail ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={onCancelEditingEmail}
                            aria-label="Batal edit email"
                            className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          {lead.email ? (
                            <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                              <Mail className="h-3 w-3 shrink-0 text-[#0EA5E9]" />
                              <span className="max-w-[180px] truncate">
                                {lead.email}
                              </span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onStartEditingEmail(lead)}
                              className="inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-500 transition hover:border-[#0EA5E9] hover:text-[#0EA5E9]"
                            >
                              <Pencil className="h-3 w-3" />
                              Tambah email
                            </button>
                          )}
                          {lead.email && (
                            <button
                              type="button"
                              onClick={() => onStartEditingEmail(lead)}
                              title="Edit email"
                              className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-[#1B0D8E]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <StatusBadge
                        status={lead.emailStatus as OutreachEmailStatusType}
                      />
                    </td>

                    <td className="px-4 py-3 align-top text-[11px] text-slate-500">
                      {formatDateTime(lead.lastEmailedAt)}
                    </td>

                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onSendSingle(lead.id)}
                        disabled={!hasValidEmail || isRowSending || isSending}
                        title={
                          hasValidEmail
                            ? "Kirim email ke lead ini"
                            : "Tambahkan email terlebih dahulu"
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                      >
                        {isRowSending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Send className="h-3 w-3" />
                        )}
                        Kirim
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-500">
        <span>
          Pengirim Azure:{" "}
          <strong className="text-slate-700">
            {config.azureSenderEmail || "Belum dikonfigurasi"}
          </strong>
        </span>
        <span>
          Kontak proposal VJC:{" "}
          <strong className="text-slate-700">{config.businessPhone}</strong>
        </span>
      </div>
    </section>
  );
}
