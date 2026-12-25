import Link from "next/link";
import { ArrowLeft, BookOpen, MessageCircle, SearchX } from "lucide-react";
import { Footer } from "@/components/customer/Footer";
import { Navbar } from "@/components/customer/Navbar";
import { TrackedLink } from "@/components/customer/TrackedLink";
import {
  buildWhatsAppUrl,
  getBusinessConfig,
} from "@/components/customer/site-config";

export default async function NotFound() {
  const config = await getBusinessConfig();
  const waUrl = buildWhatsAppUrl(
    config.whatsappDigits,
    "Halo Vens Jaya Computindo (VJC), saya mengalami halaman tidak ditemukan di website dan ingin konsultasi pemasangan CCTV."
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A]">
      <Navbar
        businessName={config.businessName}
        phoneDisplay={config.phoneDisplay}
        phoneHref={config.phoneHref}
        whatsappUrl={config.whatsappUrl}
      />

      <main className="vjc-grid-dark relative flex flex-1 items-center justify-center overflow-hidden bg-[#0F172A] px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="vjc-frame relative w-full max-w-2xl border border-white/20 bg-[#0b1224]/90 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0EA5E9]/40 bg-[#1B0D8E]/40 text-[#38BDF8]">
            <SearchX className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-bold tracking-[0.16em] text-[#0EA5E9] uppercase">
            Error 404 • {config.shortName}
          </p>

          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Halaman Tidak Ditemukan
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
            Maaf, halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau
            alamat URL yang dimasukkan belum tepat. Silakan kembali ke beranda,
            baca panduan CCTV kami, atau hubungi tim{" "}
            <strong className="font-semibold text-white">
              {config.businessName}
            </strong>{" "}
            langsung.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B0D8E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#140a6d]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/artikel"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-white/50 hover:bg-white/10"
            >
              <BookOpen className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
              <span>Baca Artikel</span>
            </Link>

            <TrackedLink
              eventType="whatsapp_click"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10B981] px-5 py-3 text-sm font-bold text-[#04231a] transition hover:bg-[#34d399]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
            </TrackedLink>
          </div>
        </div>
      </main>

      <Footer config={config} />
    </div>
  );
}
