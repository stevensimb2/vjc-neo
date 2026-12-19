"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { trackEvent } from "./analytics";

interface NavbarProps {
  businessName: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappUrl: string;
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#paket", label: "Paket CCTV" },
  { href: "/#area-layanan", label: "Area Layanan" },
  { href: "/artikel", label: "Artikel" },
  { href: "/kontak", label: "Kontak" },
];

export function Navbar({
  businessName,
  phoneDisplay,
  phoneHref,
  whatsappUrl,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const waHref = `${whatsappUrl}?text=${encodeURIComponent(
    "Halo Vens Jaya Computindo (VJC), saya ingin konsultasi pemasangan CCTV & sistem keamanan."
  )}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 transition hover:opacity-90"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-1 ring-[#1B0D8E]/15">
            <Image
              src="/logo-vjc.png"
              alt={`Logo ${businessName} (VJC)`}
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-[#0F172A] sm:text-base">
              {businessName}
            </span>
            <span className="block text-[11px] font-semibold text-[#1B0D8E]">
              VJC • CCTV &amp; Sistem Keamanan
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-700 transition hover:text-[#1B0D8E]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={phoneHref}
            onClick={() => trackEvent("phone_click")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#1B0D8E]/30 hover:text-[#1B0D8E]"
          >
            <Phone className="h-3.5 w-3.5 text-[#1B0D8E]" aria-hidden="true" />
            <span>{phoneDisplay}</span>
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Konsultasi WA</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pt-3 pb-5 md:hidden">
          <nav
            aria-label="Navigasi Mobile"
            className="flex flex-col space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-[#1B0D8E]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent("whatsapp_click");
                setMobileOpen(false);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat WhatsApp ({phoneDisplay})
            </a>
            <a
              href={phoneHref}
              onClick={() => {
                trackEvent("phone_click");
                setMobileOpen(false);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-[#0F172A]"
            >
              <Phone className="h-4 w-4 text-[#1B0D8E]" aria-hidden="true" />
              Telepon {phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
