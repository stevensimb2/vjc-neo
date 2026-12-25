"use client";

import type { AggregatedAnalytics } from "@/components/admin/analytics-utils";

interface TopPagesCardProps {
  topPages: AggregatedAnalytics["topPages"];
}

export function TopPagesCard({ topPages }: TopPagesCardProps) {
  if (topPages.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-[#0F172A]">
        Halaman Paling Banyak Dikunjungi
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="pb-2 font-semibold">Path Halaman</th>
              <th className="pb-2 text-right font-semibold">Kunjungan</th>
              <th className="pb-2 text-right font-semibold">Porsi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {topPages.map((page) => (
              <tr key={page.path}>
                <td className="py-2.5 font-mono text-[#0F172A]">{page.path}</td>
                <td className="py-2.5 text-right font-semibold text-slate-700">
                  {page.visits.toLocaleString("id-ID")}
                </td>
                <td className="py-2.5 text-right text-slate-500">
                  {page.percentage}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
