import {
  Award,
  ClipboardCheck,
  Headphones,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";
import {
  INSTALLATION_STEPS,
  VJC_ADVANTAGES,
} from "@/components/customer/site-data";

function getAdvantageIcon(id: string) {
  switch (id) {
    case "survey-gratis":
      return ClipboardCheck;
    case "instalasi-rapi":
      return Wrench;
    case "perangkat-original":
      return ShieldCheck;
    case "pantau-hp":
      return Smartphone;
    case "teknisi-berpengalaman":
      return Award;
    default:
      return Headphones;
  }
}

export function AdvantagesProcessSection() {
  return (
    <section id="keunggulan" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold text-[#1B0D8E]">
            Keunggulan Vens Jaya Computindo
          </p>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Mengapa Pemilik Rumah &amp; Bisnis Mempercayakan Keamanan pada VJC
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Pemasangan CCTV yang baik bukan sekadar menempel kamera, melainkan
            memastikan sudut pandang tepat, kabel aman, dan sistem tetap stabil
            untuk jangka panjang.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {VJC_ADVANTAGES.map((adv) => {
            const Icon = getAdvantageIcon(adv.id);
            return (
              <div
                key={adv.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#1B0D8E]/30 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B0D8E]/10 text-[#1B0D8E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#0F172A]">
                  {adv.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {adv.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 rounded-3xl bg-[#0F172A] p-7 text-white sm:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#0EA5E9]">
              Proses Mudah &amp; Transparan
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-3xl">
              4 Langkah Pemasangan CCTV di Vens Jaya Computindo
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {INSTALLATION_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B0D8E] text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
