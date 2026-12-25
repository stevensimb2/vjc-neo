"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, MessageCircle, RotateCcw } from "lucide-react";

const FALLBACK_BRAND = "Vens Jaya Computindo (VJC)";
const FALLBACK_PHONE_DISPLAY = "+62 851 7303 8819";
const FALLBACK_WA_URL = `https://wa.me/6285173038819?text=${encodeURIComponent(
  "Halo Vens Jaya Computindo (VJC), saya mengalami kendala teknis saat membuka website dan ingin konsultasi pemasangan CCTV."
)}`;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/error]", error.digest ?? "unexpected-error");
  }, [error]);

  return (
    <main className="vjc-grid-dark flex min-h-screen items-center justify-center bg-[#0F172A] px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="vjc-frame w-full max-w-2xl border border-white/20 bg-[#0b1224]/90 p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-bold tracking-[0.16em] text-[#0EA5E9] uppercase">
          Gangguan Sementara • {FALLBACK_BRAND}
        </p>

        <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Terjadi Kendala Saat Memuat Halaman
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
          Maaf atas ketidaknyamanannya. Sistem kami mengalami gangguan sementara
          ketika memproses permintaan Anda. Silakan coba muat ulang atau hubungi
          tim kami langsung melalui WhatsApp jika kendala berlanjut.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1B0D8E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#140a6d]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-white/50 hover:bg-white/10"
          >
            <Home className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>

          <a
            href={FALLBACK_WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10B981] px-5 py-3 text-sm font-bold text-[#04231a] transition hover:bg-[#34d399]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Hubungi via WhatsApp ({FALLBACK_PHONE_DISPLAY})</span>
          </a>
        </div>
      </div>
    </main>
  );
}
