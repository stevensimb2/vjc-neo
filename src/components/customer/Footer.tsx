import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import type { BusinessConfig } from "./site-config";
import { buildWhatsAppUrl } from "./site-config";
import { TrackedLink } from "./TrackedLink";

interface FooterProps {
  config: BusinessConfig;
}

export function Footer({ config }: FooterProps) {
  const waHref = buildWhatsAppUrl(
    config.whatsappDigits,
    "Halo Vens Jaya Computindo (VJC), saya ingin bertanya mengenai layanan pemasangan CCTV."
  );

  return (
    <footer className="bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-white/20">
                <Image
                  src="/logo-vjc.png"
                  alt={`Logo ${config.businessName} (VJC)`}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-base font-extrabold text-white">
                  {config.businessName}
                </p>
                <p className="text-xs font-semibold text-[#0EA5E9]">
                  VJC • Sistem Keamanan &amp; CCTV
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Mitra profesional jasa pasang CCTV, IP Camera, sistem alarm, dan
              access control untuk rumah, ruko, kantor, dan gudang di seluruh
              Jabodetabek.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 ring-1 ring-white/10">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
              Perangkat Original &amp; Garansi Resmi
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Layanan &amp; Paket
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#paket"
                  className="transition hover:text-white"
                >
                  Paket CCTV Rumah 4 Kamera
                </Link>
              </li>
              <li>
                <Link
                  href="/#paket"
                  className="transition hover:text-white"
                >
                  Paket CCTV &amp; Alarm Ruko
                </Link>
              </li>
              <li>
                <Link
                  href="/#paket"
                  className="transition hover:text-white"
                >
                  Paket IP Camera Kantor
                </Link>
              </li>
              <li>
                <Link
                  href="/#paket"
                  className="transition hover:text-white"
                >
                  Paket CCTV Gudang &amp; Pabrik
                </Link>
              </li>
              <li>
                <Link
                  href="/artikel"
                  className="transition hover:text-white"
                >
                  Artikel &amp; Panduan Keamanan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Area Layanan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>Jakarta Selatan, Pusat &amp; Barat</li>
              <li>Jakarta Utara &amp; Jakarta Timur</li>
              <li>Tangerang, BSD &amp; Bintaro</li>
              <li>Bekasi, Harapan Indah &amp; Cikarang</li>
              <li>Depok, Margonda &amp; Cinere</li>
              <li>Bogor, Sentul &amp; Cibinong</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">
              Hubungi Langsung
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9]"
                  aria-hidden="true"
                />
                <TrackedLink
                  eventType="phone_click"
                  href={config.phoneHref}
                  className="font-semibold text-white transition hover:text-[#0EA5E9]"
                >
                  {config.phoneDisplay}
                </TrackedLink>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9]"
                  aria-hidden="true"
                />
                <span className="text-slate-300">{config.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9]"
                  aria-hidden="true"
                />
                <span className="text-slate-300">
                  Senin – Sabtu, 08.00 – 18.00 WIB
                </span>
              </li>
            </ul>

            <div className="mt-5 flex flex-col gap-2.5">
              <TrackedLink
                eventType="whatsapp_click"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Konsultasi via WhatsApp
              </TrackedLink>
              <Link
                href="/kontak"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Jadwalkan Survey Gratis
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {config.businessName} (
            {config.shortName}). Hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/kontak" className="transition hover:text-white">
              Kontak
            </Link>
            <Link href="/artikel" className="transition hover:text-white">
              Artikel
            </Link>
            <a href="/sitemap.xml" className="transition hover:text-white">
              Sitemap
            </a>
            <a href="/llms.txt" className="transition hover:text-white">
              llms.txt
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
