"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  Send,
  X,
} from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  DEFAULT_OUTREACH_TEMPLATE,
  isValidEmailAddress,
  JABODETABEK_AREAS,
  type BusinessCategory,
  type JabodetabekArea,
  type LeadsSummaryStats,
  type OutreachConfigStatus,
  type OutreachEmailStatusType,
  type OutreachLeadDTO,
  type SearchProvider,
} from "@/components/leads-finder/constants";
import { EmailTemplateEditor } from "@/components/leads-finder/EmailTemplateEditor";
import { StatusBadge } from "@/components/leads-finder/StatusBadge";

interface LeadsFinderClientProps {
  initialLeads: OutreachLeadDTO[];
  initialStats: LeadsSummaryStats;
  initialConfig: OutreachConfigStatus;
}

interface BannerNotice {
  type: "success" | "error" | "info";
  message: string;
}

interface SendResultItem {
  leadId: string;
  businessName: string;
  email: string | null;
  status: "SENT" | "FAILED" | "SKIPPED";
  error?: string;
}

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

function computeStats(leads: OutreachLeadDTO[]): LeadsSummaryStats {
  let withEmail = 0;
  let pending = 0;
  let sent = 0;
  let failed = 0;
  for (const lead of leads) {
    if (lead.email && isValidEmailAddress(lead.email)) withEmail += 1;
    if (lead.emailStatus === "SENT") sent += 1;
    else if (lead.emailStatus === "FAILED") failed += 1;
    else pending += 1;
  }
  return { total: leads.length, withEmail, pending, sent, failed };
}

export function LeadsFinderClient({
  initialLeads,
  initialStats,
  initialConfig,
}: LeadsFinderClientProps) {
  const [leads, setLeads] = useState<OutreachLeadDTO[]>(initialLeads);
  const [stats, setStats] = useState<LeadsSummaryStats>(initialStats);
  const [config, setConfig] = useState<OutreachConfigStatus>(initialConfig);

  // Discovery controls
  const [selectedArea, setSelectedArea] =
    useState<JabodetabekArea>("Jakarta Selatan");
  const [selectedCategory, setSelectedCategory] =
    useState<BusinessCategory>("Gudang/Logistik");
  const [provider, setProvider] = useState<SearchProvider>("osm");
  const [limit, setLimit] = useState<number>(40);
  const [isSearching, setIsSearching] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Table filters
  const [filterCity, setFilterCity] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterEmailMode, setFilterEmailMode] = useState<
    "all" | "with-email" | "missing-email"
  >("all");
  const [searchText, setSearchText] = useState<string>("");

  // Selection & inline email editing
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingEmailValue, setEditingEmailValue] = useState<string>("");
  const [savingEmailId, setSavingEmailId] = useState<string | null>(null);

  // Template & Azure sending
  const [templateSubject, setTemplateSubject] = useState<string>(
    DEFAULT_OUTREACH_TEMPLATE.subject
  );
  const [templateBody, setTemplateBody] = useState<string>(
    DEFAULT_OUTREACH_TEMPLATE.body
  );
  const [isSending, setIsSending] = useState(false);
  const [sendingSingleId, setSendingSingleId] = useState<string | null>(null);
  const [lastSendResults, setLastSendResults] = useState<SendResultItem[]>([]);
  const [notice, setNotice] = useState<BannerNotice | null>(null);

  const filteredLeads = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return leads.filter((lead) => {
      if (filterCity && lead.city !== filterCity) return false;
      if (filterCategory && lead.category !== filterCategory) return false;
      if (filterStatus && lead.emailStatus !== filterStatus) return false;
      if (filterEmailMode === "with-email" && !lead.email?.trim()) return false;
      if (filterEmailMode === "missing-email" && lead.email?.trim()) {
        return false;
      }
      if (q) {
        const haystack = [
          lead.businessName,
          lead.city,
          lead.address,
          lead.email,
          lead.phone,
          lead.website,
          lead.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    leads,
    filterCity,
    filterCategory,
    filterStatus,
    filterEmailMode,
    searchText,
  ]);

  const allFilteredSelected =
    filteredLeads.length > 0 &&
    filteredLeads.every((lead) => selectedIds.has(lead.id));

  const selectedWithEmailCount = useMemo(
    () =>
      leads.filter(
        (lead) =>
          selectedIds.has(lead.id) &&
          Boolean(lead.email && isValidEmailAddress(lead.email))
      ).length,
    [leads, selectedIds]
  );

  const previewLead = useMemo(() => {
    const firstSelected = leads.find((lead) => selectedIds.has(lead.id));
    return firstSelected ?? filteredLeads[0] ?? leads[0] ?? null;
  }, [leads, selectedIds, filteredLeads]);

  async function refreshLeads() {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/leads-finder/leads", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          message: data.error || "Gagal memuat ulang daftar lead.",
        });
        return;
      }
      setLeads(data.leads ?? []);
      if (data.stats) setStats(data.stats);
      if (data.config) setConfig(data.config);
    } catch {
      setNotice({
        type: "error",
        message: "Koneksi gagal saat memuat daftar lead.",
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSearch() {
    setIsSearching(true);
    setNotice(null);
    try {
      const res = await fetch("/api/leads-finder/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area: selectedArea,
          category: selectedCategory,
          provider,
          limit,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          message: data.error || "Pencarian bisnis Jabodetabek gagal.",
        });
        return;
      }

      const providerLabel =
        data.providerUsed === "google"
          ? "Google Places API"
          : "OpenStreetMap Overpass";

      setNotice({
        type: "success",
        message: `Selesai (${providerLabel}): ditemukan ${data.found} bisnis di ${data.area}, ${data.saved} lead baru disimpan (${data.withEmailInNew} memiliki email), ${data.skippedDuplicates} duplikat dilewati.`,
      });

      setFilterCity(selectedArea);
      await refreshLeads();
    } catch {
      setNotice({
        type: "error",
        message: "Gagal menghubungi server saat mencari bisnis.",
      });
    } finally {
      setIsSearching(false);
    }
  }

  function toggleSelectAllFiltered() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const lead of filteredLeads) {
          next.delete(lead.id);
        }
      } else {
        for (const lead of filteredLeads) {
          next.add(lead.id);
        }
      }
      return next;
    });
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllWithValidEmail() {
    const next = new Set<string>();
    for (const lead of filteredLeads) {
      if (lead.email && isValidEmailAddress(lead.email)) {
        next.add(lead.id);
      }
    }
    setSelectedIds(next);
  }

  function startEditingEmail(lead: OutreachLeadDTO) {
    setEditingId(lead.id);
    setEditingEmailValue(lead.email || "");
    setNotice(null);
  }

  function cancelEditingEmail() {
    setEditingId(null);
    setEditingEmailValue("");
  }

  async function saveInlineEmail(leadId: string) {
    const trimmed = editingEmailValue.trim();
    if (trimmed && !isValidEmailAddress(trimmed)) {
      setNotice({
        type: "error",
        message: `Format email tidak valid: "${trimmed}".`,
      });
      return;
    }

    setSavingEmailId(leadId);
    try {
      const res = await fetch(`/api/leads-finder/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          message: data.error || "Gagal menyimpan alamat email.",
        });
        return;
      }

      const updatedList = leads.map((item) =>
        item.id === leadId ? (data.lead as OutreachLeadDTO) : item
      );
      setLeads(updatedList);
      setStats(computeStats(updatedList));
      setEditingId(null);
      setEditingEmailValue("");
      setNotice({
        type: "success",
        message: trimmed
          ? `Email "${trimmed}" berhasil disimpan.`
          : "Alamat email berhasil dikosongkan.",
      });
    } catch {
      setNotice({
        type: "error",
        message: "Gagal menghubungi server saat menyimpan email.",
      });
    } finally {
      setSavingEmailId(null);
    }
  }

  async function sendEmailsToIds(targetIds: string[], singleId?: string) {
    if (targetIds.length === 0) {
      setNotice({
        type: "info",
        message: "Pilih minimal satu lead terlebih dahulu.",
      });
      return;
    }

    if (singleId) setSendingSingleId(singleId);
    else setIsSending(true);
    setNotice(null);
    setLastSendResults([]);

    try {
      const res = await fetch("/api/leads-finder/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: targetIds,
          subject: templateSubject,
          body: templateBody,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          message: data.error || "Pengiriman email via Azure gagal.",
        });
        return;
      }

      const results = (data.results ?? []) as SendResultItem[];
      setLastSendResults(results);

      const summary = data.summary as {
        total: number;
        sent: number;
        failed: number;
        skipped: number;
      };

      setNotice({
        type: summary.failed > 0 ? "info" : "success",
        message: `Pengiriman selesai: ${summary.sent} terkirim, ${summary.failed} gagal, ${summary.skipped} dilewati (belum ada email valid).`,
      });

      await refreshLeads();
      if (!singleId && summary.sent > 0) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          for (const item of results) {
            if (item.status === "SENT") next.delete(item.leadId);
          }
          return next;
        });
      }
    } catch {
      setNotice({
        type: "error",
        message: "Terjadi kesalahan jaringan saat mengirim email via Azure.",
      });
    } finally {
      setIsSending(false);
      setSendingSingleId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Jabodetabek B2B Lead Finder &amp; Azure Email
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Temukan prospek bisnis B2B di Jabodetabek, lengkapi email kontak, dan
            kirim proposal CCTV Vens Jaya Computindo melalui Azure Communication
            Services.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshLeads}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          Muat Ulang Data
        </button>
      </div>

      {/* Config Notice if Azure not configured */}
      {!config.azureConfigured && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                Azure Communication Services belum dikonfigurasi
              </p>
              <p className="text-xs text-amber-800">
                Isi <code className="font-mono">AZURE_CS_CONNECTION_STRING</code>{" "}
                dan <code className="font-mono">AZURE_SENDER_EMAIL</code> di
                halaman Settings untuk mengaktifkan pengiriman email.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            Buka Settings
          </Link>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Leads</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Ada Email Valid</p>
          <p className="mt-1 text-2xl font-bold text-[#0EA5E9]">
            {stats.withEmail}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Terkirim</p>
          <p className="mt-1 text-2xl font-bold text-[#10B981]">{stats.sent}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Gagal</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{stats.failed}</p>
        </div>
      </div>

      {/* Discovery Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0EA5E9]/10 text-[#0EA5E9]">
            <Search className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Pencarian Bisnis Jabodetabek
            </h2>
            <p className="text-xs text-slate-500">
              Hasil otomatis dideduplikasi berdasarkan nama bisnis &amp; kota lalu
              disimpan ke database OutreachLead.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div>
            <label
              htmlFor="finder-area"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Area Jabodetabek
            </label>
            <select
              id="finder-area"
              value={selectedArea}
              onChange={(e) =>
                setSelectedArea(e.target.value as JabodetabekArea)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
            >
              {JABODETABEK_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-category"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Kategori Bisnis
            </label>
            <select
              id="finder-category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as BusinessCategory)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
            >
              {BUSINESS_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-provider"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Sumber Data
            </label>
            <select
              id="finder-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value as SearchProvider)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
            >
              <option value="osm">OpenStreetMap Overpass (Gratis)</option>
              <option value="google" disabled={!config.googlePlacesConfigured}>
                Google Places API{" "}
                {config.googlePlacesConfigured ? "(Aktif)" : "(Belum diset)"}
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-limit"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Maks. Hasil
            </label>
            <select
              id="finder-limit"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
            >
              <option value={20}>20 bisnis</option>
              <option value={40}>40 bisnis</option>
              <option value={60}>60 bisnis</option>
              <option value={80}>80 bisnis</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B0D8E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#150A6E] disabled:opacity-60"
            >
              {isSearching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Cari Bisnis Jabodetabek
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
      {notice && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          <p className="font-medium">{notice.message}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded p-0.5 opacity-70 hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Detailed Send Results (shown after Azure send) */}
      {lastSendResults.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Ringkasan Pengiriman Terakhir
            </h3>
            <button
              type="button"
              onClick={() => setLastSendResults([])}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              Tutup
            </button>
          </div>
          <ul className="max-h-40 space-y-1.5 overflow-y-auto text-xs">
            {lastSendResults.map((item) => (
              <li
                key={item.leadId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5"
              >
                <span className="font-medium text-[#0F172A]">
                  {item.businessName}{" "}
                  <span className="font-normal text-slate-500">
                    ({item.email || "tanpa email"})
                  </span>
                </span>
                <span
                  className={
                    item.status === "SENT"
                      ? "font-semibold text-emerald-700"
                      : item.status === "FAILED"
                        ? "font-semibold text-rose-700"
                        : "font-semibold text-amber-700"
                  }
                >
                  {item.status}
                  {item.error ? ` — ${item.error}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Template Editor */}
      <EmailTemplateEditor
        subject={templateSubject}
        body={templateBody}
        onSubjectChange={setTemplateSubject}
        onBodyChange={setTemplateBody}
        onReset={() => {
          setTemplateSubject(DEFAULT_OUTREACH_TEMPLATE.subject);
          setTemplateBody(DEFAULT_OUTREACH_TEMPLATE.body);
        }}
        previewLead={previewLead}
        senderPhone={config.businessPhone}
      />

      {/* Results Table Section */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Table Toolbar */}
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
                onClick={selectAllWithValidEmail}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Pilih yang Ada Email
              </button>
              <button
                type="button"
                onClick={() => sendEmailsToIds(Array.from(selectedIds))}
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
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari nama, alamat, email, website..."
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1B0D8E] focus:outline-none"
            />
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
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
              onChange={(e) => setFilterCategory(e.target.value)}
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
              onChange={(e) => setFilterStatus(e.target.value)}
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
                setFilterEmailMode(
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAllFiltered}
                    aria-label="Pilih semua lead yang tampil"
                    className="h-4 w-4 rounded border-slate-300 text-[#1B0D8E] focus:ring-[#1B0D8E]"
                  />
                </th>
                <th className="px-4 py-3">Bisnis &amp; Alamat</th>
                <th className="px-4 py-3">Area / Kategori</th>
                <th className="px-4 py-3">Telepon &amp; Website</th>
                <th className="px-4 py-3 min-w-[230px]">Email (Inline Edit)</th>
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
                          onChange={() => toggleSelectOne(lead.id)}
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

                      <td className="px-4 py-3 align-top space-y-1">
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
                                setEditingEmailValue(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void saveInlineEmail(lead.id);
                                } else if (e.key === "Escape") {
                                  cancelEditingEmail();
                                }
                              }}
                              placeholder="nama@perusahaan.co.id"
                              autoFocus
                              className="w-44 rounded-md border border-[#1B0D8E] bg-white px-2 py-1 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/20"
                            />
                            <button
                              type="button"
                              onClick={() => void saveInlineEmail(lead.id)}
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
                              onClick={cancelEditingEmail}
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
                                onClick={() => startEditingEmail(lead)}
                                className="inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-500 transition hover:border-[#0EA5E9] hover:text-[#0EA5E9]"
                              >
                                <Pencil className="h-3 w-3" />
                                Tambah email
                              </button>
                            )}
                            {lead.email && (
                              <button
                                type="button"
                                onClick={() => startEditingEmail(lead)}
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
                          onClick={() =>
                            void sendEmailsToIds([lead.id], lead.id)
                          }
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

        {/* Footer note */}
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
    </div>
  );
}
