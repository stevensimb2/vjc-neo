"use client";

import { useState } from "react";
import { Eye, FileText, RotateCcw, Sparkles } from "lucide-react";
import { EMAIL_TEMPLATES } from "@/data/email-templates";
import {
  DEFAULT_OUTREACH_TEMPLATE,
  renderTemplateText,
  type OutreachLeadDTO,
} from "@/components/leads-finder/constants";

interface EmailTemplateEditorProps {
  subject: string;
  body: string;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onReset: () => void;
  previewLead: OutreachLeadDTO | null;
  senderPhone: string;
}

const TEMPLATE_VARIABLES = [
  { token: "{{businessName}}", label: "Nama Bisnis" },
  { token: "{{city}}", label: "Kota/Area" },
  { token: "{{senderPhone}}", label: "No. Telepon VJC" },
] as const;

export function EmailTemplateEditor({
  subject,
  body,
  onSubjectChange,
  onBodyChange,
  onReset,
  previewLead,
  senderPhone,
}: EmailTemplateEditorProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");

  const coldOutreachTemplates = EMAIL_TEMPLATES.filter(
    (tpl) => tpl.category === "cold-outreach"
  );
  const followUpTemplates = EMAIL_TEMPLATES.filter(
    (tpl) => tpl.category === "follow-up"
  );
  const otherTemplates = EMAIL_TEMPLATES.filter(
    (tpl) => tpl.category !== "cold-outreach" && tpl.category !== "follow-up"
  );

  function handleSelectTemplate(templateId: string) {
    setSelectedTemplateId(templateId);
    if (!templateId) {
      onReset();
      return;
    }
    const tpl = EMAIL_TEMPLATES.find((item) => item.id === templateId);
    if (tpl) {
      onSubjectChange(tpl.subject);
      onBodyChange(tpl.bodyText);
    }
  }

  const previewVars = {
    businessName: previewLead?.businessName || "PT Maju Logistik Nusantara",
    city: previewLead?.city || "Jakarta Selatan",
    senderPhone: senderPhone || "+62 851 7303 8819",
  };

  const renderedSubject = renderTemplateText(subject, previewVars);
  const renderedBody = renderTemplateText(body, previewVars);

  function handleInsertVariable(token: string) {
    onBodyChange(`${body}${body.endsWith(" ") || body.endsWith("\n") || !body ? "" : " "}${token}`);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B0D8E]/10 text-[#1B0D8E]">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Template Proposal Email B2B (Bahasa Indonesia)
            </h2>
            <p className="text-xs text-slate-500">
              Variabel otomatis didukung untuk setiap penerima email via Azure.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              showPreview
                ? "border-[#0EA5E9] bg-sky-50 text-[#0369A1]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? "Kembali ke Editor" : "Pratinjau"}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedTemplateId("");
              onReset();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {!showPreview ? (
          <>
            <div>
              <label
                htmlFor="outreach-template-select"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Pilih Template Email
              </label>
              <select
                id="outreach-template-select"
                value={selectedTemplateId}
                onChange={(e) => handleSelectTemplate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
              >
                <option value="">Default — Proposal B2B Umum VJC</option>
                {coldOutreachTemplates.length > 0 && (
                  <optgroup label="Cold Outreach">
                    {coldOutreachTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {followUpTemplates.length > 0 && (
                  <optgroup label="Follow-Up">
                    {followUpTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherTemplates.length > 0 && (
                  <optgroup label="Lainnya">
                    {otherTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="outreach-subject"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Subjek Email
              </label>
              <input
                id="outreach-subject"
                type="text"
                value={subject}
                onChange={(e) => onSubjectChange(e.target.value)}
                placeholder={DEFAULT_OUTREACH_TEMPLATE.subject}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="outreach-body"
                  className="text-xs font-semibold text-slate-700"
                >
                  Isi Pesan (Plain Text — otomatis dibungkus HTML bermerek VJC)
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#0EA5E9]" />
                  {TEMPLATE_VARIABLES.map((v) => (
                    <button
                      key={v.token}
                      type="button"
                      onClick={() => handleInsertVariable(v.token)}
                      title={`Sisipkan ${v.label}`}
                      className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-800 transition hover:bg-sky-100"
                    >
                      {v.token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="outreach-body"
                rows={11}
                value={body}
                onChange={(e) => onBodyChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:border-[#1B0D8E] focus:outline-none focus:ring-2 focus:ring-[#1B0D8E]/15"
              />
            </div>
          </>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <div className="bg-[#1B0D8E] px-5 py-4 text-white">
              <p className="text-base font-bold">Vens Jaya Computindo</p>
              <p className="text-xs text-sky-200">
                Solusi CCTV &amp; Sistem Keamanan Profesional — Jabodetabek
              </p>
            </div>
            <div className="space-y-3 bg-white p-5">
              <div className="border-b border-slate-100 pb-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Subjek
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {renderedSubject}
                </p>
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {renderedBody}
              </div>
              <div className="pt-2">
                <span className="inline-block rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white">
                  Hubungi via WhatsApp ({previewVars.senderPhone})
                </span>
              </div>
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-[11px] text-slate-500">
              Pratinjau menggunakan data:{" "}
              <span className="font-semibold text-slate-700">
                {previewVars.businessName}
              </span>{" "}
              ({previewVars.city})
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
