import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { SERVICE_AREAS } from "@/data/service-areas";

export function ServiceAreasSection() {
  return (
    <section
      id="area-layanan"
      className="scroll-mt-20 bg-[#0F172A] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-sm font-bold text-[#0EA5E9]">
                Area Layanan Jabodetabek
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Tim Teknisi Siap Survey &amp; Pasang ke Lokasi Anda
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Melayani pemasangan baru, upgrade kamera, dan perawatan sistem
                keamanan di seluruh wilayah Jakarta, Bogor, Depok, Tangerang,
                Tangerang Selatan, dan Bekasi.
              </p>
              <Link
                href="/kontak"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-sky-100"
              >
                <span>Cek Jadwal Teknisi di Area Anda</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ul className="border-t border-white/20 lg:col-span-8">
            {SERVICE_AREAS.map((area) => (
              <li
                key={area.slug}
                className="grid grid-cols-1 gap-2 border-b border-white/15 py-5 sm:grid-cols-12 sm:gap-6"
              >
                <div className="sm:col-span-4">
                  <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-white">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[#0EA5E9]"
                      aria-hidden="true"
                    />
                    {area.name}
                  </h3>
                  <p className="mt-0.5 pl-6 text-xs font-medium text-slate-400">
                    {area.province}
                  </p>
                </div>
                <div className="sm:col-span-8">
                  <p className="text-sm leading-relaxed text-slate-200">
                    <span className="font-semibold text-white">Cakupan: </span>
                    {area.kecamatan.join(", ")}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {area.description}
                  </p>
                  {area.highlights.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-sky-300">
                      {area.highlights.map((highlight) => (
                        <span key={highlight}>{highlight}</span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
