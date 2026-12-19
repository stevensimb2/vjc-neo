import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function ArticleNotFound() {
  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B0D8E]/10 text-[#1B0D8E]">
          <BookOpen className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Artikel Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Maaf, artikel yang Anda cari mungkin telah dipindahkan atau belum
          dipublikasikan. Silakan jelajahi panduan CCTV lainnya dari Vens Jaya
          Computindo.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/artikel"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B0D8E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#140a6d]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Artikel</span>
          </Link>
          <Link
            href="/kontak"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100"
          >
            Konsultasi Gratis
          </Link>
        </div>
      </div>
    </section>
  );
}
