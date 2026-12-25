import Link from "next/link";
import {
  Building2,
  Check,
  Home,
  MessageCircle,
  Store,
  Warehouse,
} from "lucide-react";
import { TrackedLink } from "@/components/customer/TrackedLink";
import { buildWhatsAppUrl } from "@/components/customer/site-config";
import {
  ADDITIONAL_SERVICES,
  SECURITY_PACKAGES,
} from "@/components/customer/site-data";

function getPackageIcon(category: "Rumah" | "Kantor" | "Gudang" | "Ruko") {
  switch (category) {
    case "Rumah":
      return Home;
    case "Ruko":
      return Store;
    case "Kantor":
      return Building2;
    case "Gudang":
      return Warehouse;
  }
}

interface PackagesSectionProps {
  whatsappDigits: string;
}

export function PackagesSection({ whatsappDigits }: PackagesSectionProps) {
  return (
    <>
      <section
        aria-labelledby="standar-pengerjaan"
        className="border-b border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="standar-pengerjaan" className="sr-only">
            Standar pengerjaan VJC
          </h2>
          <ul className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {[
              [
                "Pemetaan bebas blind spot",
                "Gerbang, parkir, kasir, hingga area gudang.",
              ],
              [
                "Kabel rapi dalam conduit",
                "Aman dari cuaca dan tidak merusak tampilan bangunan.",
              ],
              [
                "Perangkat original bergaransi",
                "Hikvision, Dahua, HiLook, Ezviz + HDD surveillance.",
              ],
              [
                "Setting aplikasi HP & training",
                "Sampai Anda lancar memantau dan memutar rekaman.",
              ],
            ].map(([title, desc]) => (
              <li key={title} className="flex gap-3 py-5 sm:px-5 lg:first:pl-0">
                <Check
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1B0D8E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{title}</p>
                  <p className="mt-0.5 text-sm leading-snug text-slate-600">
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="paket" className="vjc-grid-light scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-bold text-[#1B0D8E]">
              Paket CCTV &amp; Alarm VJC
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold text-[#0F172A] sm:text-5xl">
              Pilihan Paket untuk Rumah, Ruko, Kantor &amp; Gudang
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Seluruh paket sudah termasuk perangkat original, harddisk
              surveillance, jasa pemasangan rapi, dan konfigurasi pantau lewat
              HP. Jumlah titik dapat disesuaikan dengan kebutuhan lokasi Anda.
            </p>
          </div>

          <div className="mt-10 hidden overflow-hidden border border-[#0F172A] bg-white lg:block">
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <caption className="bg-[#0F172A] px-5 py-3 text-left text-sm font-bold text-white">
                Perbandingan cepat paket CCTV VJC
              </caption>
              <thead>
                <tr className="border-b border-slate-300">
                  <th
                    scope="col"
                    className="w-32 px-5 py-3 text-xs font-semibold text-slate-500"
                  >
                    Paket
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <th
                      key={pkg.id}
                      scope="col"
                      className={`font-display px-5 py-3 align-top text-base font-extrabold text-[#0F172A] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.name}
                      {pkg.badge && (
                        <span className="mt-1 block text-xs font-bold text-[#1B0D8E]">
                          {pkg.badge}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <th
                    scope="row"
                    className="px-5 py-4 text-xs font-semibold text-slate-500"
                  >
                    Cocok untuk
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 font-semibold text-[#0F172A] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="px-5 py-4 text-xs font-semibold text-slate-500"
                  >
                    Harga
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`font-display px-5 py-4 text-lg font-extrabold text-[#1B0D8E] ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.priceLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="px-5 py-4 text-xs font-semibold text-slate-500"
                  >
                    Kamera
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 text-slate-700 ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.cameraSpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="px-5 py-4 text-xs font-semibold text-slate-500"
                  >
                    Sudah termasuk
                  </th>
                  {SECURITY_PACKAGES.map((pkg) => (
                    <td
                      key={pkg.id}
                      className={`px-5 py-4 leading-snug text-slate-700 ${
                        pkg.featured ? "bg-[#1B0D8E]/[0.06]" : ""
                      }`}
                    >
                      {pkg.highlightSummary}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {SECURITY_PACKAGES.map((pkg) => {
              const Icon = getPackageIcon(pkg.category);
              const pkgWaUrl = buildWhatsAppUrl(
                whatsappDigits,
                pkg.whatsappMessage
              );

              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col border bg-white p-6 ${
                    pkg.featured
                      ? "border-t-[6px] border-[#1B0D8E]"
                      : "border-t-[6px] border-slate-300 border-t-[#0F172A]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B0D8E]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {pkg.category}
                    </span>
                    {pkg.badge && (
                      <span
                        className={`px-2 py-0.5 text-xs font-bold ${
                          pkg.featured
                            ? "bg-[#1B0D8E] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-4 text-xl leading-tight font-extrabold text-[#0F172A]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pkg.tagline}
                  </p>

                  <div className="mt-5 border-y border-slate-200 py-4">
                    <p className="font-display text-2xl font-extrabold text-[#1B0D8E]">
                      {pkg.priceLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {pkg.cameraSpec}
                    </p>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 text-sm leading-relaxed text-slate-700">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#1B0D8E]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 space-y-2">
                    <TrackedLink
                      eventType="whatsapp_click"
                      href={pkgWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition ${
                        pkg.featured
                          ? "bg-[#10B981] text-[#04231a] hover:bg-[#34d399]"
                          : "bg-[#1B0D8E] text-white hover:bg-[#140a6d]"
                      }`}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Tanya Paket Ini</span>
                    </TrackedLink>
                    <Link
                      href="/kontak"
                      className="inline-flex w-full items-center justify-center rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#1B0D8E] hover:text-[#1B0D8E]"
                    >
                      Minta RAB &amp; Survey Gratis
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 border border-slate-300 bg-white md:grid-cols-3 md:divide-x md:divide-slate-300">
            {ADDITIONAL_SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="border-b border-slate-300 p-5 last:border-b-0 md:border-b-0"
              >
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                  {svc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {svc.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
