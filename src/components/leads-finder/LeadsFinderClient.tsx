"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { EmailTemplateEditor } from "@/components/leads-finder/EmailTemplateEditor";
import { LeadsDiscoveryForm } from "@/components/leads-finder/LeadsDiscoveryForm";
import { LeadsKpiCards } from "@/components/leads-finder/LeadsKpiCards";
import {
  LeadsSendResultsPanel,
  type BannerNotice,
  type SendResultItem,
} from "@/components/leads-finder/LeadsSendResultsPanel";
import { LeadsTable } from "@/components/leads-finder/LeadsTable";
import {
  DEFAULT_OUTREACH_TEMPLATE,
  isValidEmailAddress,
  type BusinessCategory,
  type JabodetabekArea,
  type LeadsSummaryStats,
  type OutreachConfigStatus,
  type OutreachLeadDTO,
  type SearchProvider,
} from "@/lib/outreach-utils";

interface LeadsFinderClientProps {
  initialLeads: OutreachLeadDTO[];
  initialStats: LeadsSummaryStats;
  initialConfig: OutreachConfigStatus;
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

  const [selectedArea, setSelectedArea] =
    useState<JabodetabekArea>("Jakarta Selatan");
  const [selectedCategory, setSelectedCategory] =
    useState<BusinessCategory>("Gudang/Logistik");
  const [provider, setProvider] = useState<SearchProvider>("osm");
  const [limit, setLimit] = useState<number>(40);
  const [isSearching, setIsSearching] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [filterCity, setFilterCity] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterEmailMode, setFilterEmailMode] = useState<
    "all" | "with-email" | "missing-email"
  >("all");
  const [searchText, setSearchText] = useState<string>("");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingEmailValue, setEditingEmailValue] = useState<string>("");
  const [savingEmailId, setSavingEmailId] = useState<string | null>(null);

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
      const res = await fetch(
        `/api/leads-finder/leads/${encodeURIComponent(leadId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmed || null }),
        }
      );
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

      <LeadsKpiCards stats={stats} config={config} />

      <LeadsDiscoveryForm
        selectedArea={selectedArea}
        onAreaChange={setSelectedArea}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        provider={provider}
        onProviderChange={setProvider}
        googlePlacesConfigured={config.googlePlacesConfigured}
        limit={limit}
        onLimitChange={setLimit}
        isSearching={isSearching}
        onSearch={() => void handleSearch()}
      />

      <LeadsSendResultsPanel
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        lastSendResults={lastSendResults}
        onDismissResults={() => setLastSendResults([])}
      />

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

      <LeadsTable
        filteredLeads={filteredLeads}
        config={config}
        searchText={searchText}
        onSearchTextChange={setSearchText}
        filterCity={filterCity}
        onFilterCityChange={setFilterCity}
        filterCategory={filterCategory}
        onFilterCategoryChange={setFilterCategory}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        filterEmailMode={filterEmailMode}
        onFilterEmailModeChange={setFilterEmailMode}
        selectedIds={selectedIds}
        selectedWithEmailCount={selectedWithEmailCount}
        allFilteredSelected={allFilteredSelected}
        onToggleSelectAllFiltered={toggleSelectAllFiltered}
        onToggleSelectOne={toggleSelectOne}
        onSelectAllWithValidEmail={selectAllWithValidEmail}
        editingId={editingId}
        editingEmailValue={editingEmailValue}
        onEditingEmailValueChange={setEditingEmailValue}
        savingEmailId={savingEmailId}
        onStartEditingEmail={startEditingEmail}
        onCancelEditingEmail={cancelEditingEmail}
        onSaveInlineEmail={(leadId) => void saveInlineEmail(leadId)}
        isSending={isSending}
        sendingSingleId={sendingSingleId}
        onSendSelected={() => void sendEmailsToIds(Array.from(selectedIds))}
        onSendSingle={(leadId) => void sendEmailsToIds([leadId], leadId)}
      />
    </div>
  );
}
