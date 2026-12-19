import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "./site-data";

interface FaqAccordionProps {
  items: FaqEntry[];
  defaultOpenFirst?: boolean;
}

export function FaqAccordion({
  items,
  defaultOpenFirst = true,
}: FaqAccordionProps) {
  if (items.length === 0) return null;

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs">
      {items.map((item, idx) => (
        <details
          key={`${item.question}-${idx}`}
          open={defaultOpenFirst && idx === 0}
          className="group p-5 sm:p-6"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left font-semibold text-[#0F172A] transition hover:text-[#1B0D8E] [&::-webkit-details-marker]:hidden">
            <span className="text-base leading-snug sm:text-lg">
              {item.question}
            </span>
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-open:rotate-180 group-open:bg-[#1B0D8E]/10 group-open:text-[#1B0D8E]">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </summary>
          <div className="mt-3 pr-8 text-sm leading-relaxed text-slate-600 sm:text-base">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
