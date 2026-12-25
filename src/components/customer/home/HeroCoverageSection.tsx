import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { TrackedLink } from "@/components/customer/TrackedLink";
import type { BusinessConfig } from "@/components/customer/site-config";

interface HeroCoverageSectionProps {
  config: BusinessConfig;
  heroWaUrl: string;
}

export function HeroCoverageSection({
  config,
  heroWaUrl,
}: HeroCoverageSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#0F172A] text-white">
      <div
        aria-hidden="true"
        className="vjc-grid-dark pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,black_70%,transparent)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 border-l-2 border-[#0EA5E9] pl-3 text-sm font-semibold text-sky-200">
              {config.businessName} ({config.shortName}) — spesialis CCTV
              Jabodetabek
            </p>

            <h1 className="font-display mt-5 text-4xl leading-[1.04] font-extrabold text-white sm:text-5xl lg:text-[3.6rem]">
              Jasa Pasang CCTV &amp; Sistem Keamanan Profesional untuk Rumah
              &amp; Bisnis
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Lindungi keluarga, ruko, kantor, hingga gudang Anda dengan
              instalasi kamera pengawas dan alarm yang rapi, jernih siang malam,
              serta dapat dipantau langsung dari smartphone 24 jam.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <TrackedLink
                eventType="whatsapp_click"
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-md bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#04231a] transition hover:bg-[#34d399] sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Konsultasi WhatsApp ({config.phoneDisplay})</span>
              </TrackedLink>

              <Link
                href="/kontak"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/10 sm:text-base"
              >
                <span>Jadwalkan Survey Gratis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-4 text-sm text-slate-400">
              Atau telepon langsung:{" "}
              <TrackedLink
                eventType="phone_click"
                href={config.phoneHref}
                className="font-bold text-white underline decoration-[#0EA5E9] underline-offset-4 hover:text-sky-200"
              >
                {config.phoneDisplay}
              </TrackedLink>
            </p>

            <dl className="mt-10 grid grid-cols-2 border-t border-white/15 sm:grid-cols-4">
              {[
                ["Gratis", "Survey lokasi Jabodetabek"],
                ["1 hari", "Rata-rata pasang rumah/ruko"],
                ["24 jam", "Pantau live di Android & iOS"],
                ["Resmi", "Garansi perangkat & jasa"],
              ].map(([value, label]) => (
                <div
                  key={value}
                  className="border-b border-white/10 py-4 pr-4 sm:border-r sm:border-b-0 sm:px-4 sm:first:pl-0 sm:last:border-r-0"
                >
                  <dt className="font-display text-2xl font-extrabold text-white">
                    {value}
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-slate-400">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <figure className="vjc-frame border border-white/20 bg-[#0b1224]/80 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Denah titik kamera — contoh ruko</span>
                <span className="inline-flex items-center gap-1.5 text-sky-300">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#10B981]"
                  />
                  Tanpa blind spot
                </span>
              </div>

              <svg
                viewBox="0 0 480 350"
                role="img"
                aria-label="Denah contoh ruko dengan empat kamera CCTV yang menutup gerbang, halaman parkir, area kasir, dan gudang"
                className="h-auto w-full"
              >
                <path
                  d="M40 40 H440 V320 H270 M170 320 H40 V40"
                  fill="none"
                  stroke="rgba(226,232,240,0.55)"
                  strokeWidth="2"
                />
                <rect
                  x="40"
                  y="40"
                  width="400"
                  height="165"
                  fill="rgba(27,13,142,0.22)"
                  stroke="rgba(226,232,240,0.55)"
                  strokeWidth="2"
                />
                <path
                  d="M240 40 V205 M40 120 H240"
                  stroke="rgba(226,232,240,0.3)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M170 320 H270"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                  strokeDasharray="2 5"
                />

                <path
                  className="vjc-fov vjc-fov-1"
                  d="M232 213 L168 320 H300 Z"
                  fill="rgba(14,165,233,0.26)"
                />
                <path
                  className="vjc-fov vjc-fov-2"
                  d="M56 306 L250 232 V318 Z"
                  fill="rgba(14,165,233,0.2)"
                />
                <path
                  className="vjc-fov vjc-fov-3"
                  d="M52 52 L232 66 V190 Z"
                  fill="rgba(14,165,233,0.26)"
                />
                <path
                  className="vjc-fov vjc-fov-4"
                  d="M428 52 L252 66 V190 Z"
                  fill="rgba(14,165,233,0.2)"
                />

                <g
                  fill="rgba(203,213,225,0.85)"
                  fontSize="11"
                  fontWeight="600"
                >
                  <text x="110" y="168">Kasir</text>
                  <text x="320" y="168">Gudang</text>
                  <text x="318" y="282">Halaman &amp; parkir</text>
                  <text x="184" y="340">Gerbang</text>
                </g>

                {[
                  { n: 1, x: 232, y: 213 },
                  { n: 2, x: 56, y: 306 },
                  { n: 3, x: 52, y: 52 },
                  { n: 4, x: 428, y: 52 },
                ].map((cam) => (
                  <g key={cam.n}>
                    <circle
                      cx={cam.x}
                      cy={cam.y}
                      r="11"
                      fill="#0F172A"
                      stroke="#0EA5E9"
                      strokeWidth="2"
                    />
                    <text
                      x={cam.x}
                      y={cam.y + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill="#ffffff"
                    >
                      {cam.n}
                    </text>
                  </g>
                ))}
              </svg>

              <figcaption className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
                <span>
                  <b className="text-sky-300">1</b> Pintu &amp; teras depan
                </span>
                <span>
                  <b className="text-sky-300">2</b> Pagar &amp; garasi
                </span>
                <span>
                  <b className="text-sky-300">3</b> Area kasir
                </span>
                <span>
                  <b className="text-sky-300">4</b> Gudang &amp; stok
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
