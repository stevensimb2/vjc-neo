import Image from "next/image";
import { MessageCircle, Phone, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-[#0F172A] flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl shadow-md ring-1 ring-[#1B0D8E]/15">
            <Image
              src="/logo-vjc.png"
              alt="Logo Vens Jaya Computindo (VJC)"
              fill
              sizes="80px"
              className="object-cover"
              priority
            />
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#1B0D8E]/10 px-4 py-1.5 text-sm font-semibold text-[#1B0D8E]">
            <ShieldCheck className="h-4 w-4 text-[#0EA5E9]" />
            Sistem Keamanan &amp; CCTV Profesional
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A]">
            Vens Jaya Computindo
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Mitra terpercaya untuk instalasi CCTV, kamera keamanan, dan solusi
            pengawasan modern bagi rumah, kantor, toko, dan area industri di
            Indonesia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="https://wa.me/6285173038819"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <MessageCircle className="h-5 w-5" />
            Konsultasi via WhatsApp
          </a>
          <a
            href="tel:+6285173038819"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B0D8E] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-950"
          >
            <Phone className="h-4 w-4" />
            +62 851 7303 8819
          </a>
        </div>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Vens Jaya Computindo (VJC). All
          rights reserved.
        </p>
      </div>
    </main>
  );
}
