import type { EmailTemplateItem } from "@/types/content";

/**
 * Cold-outreach & follow-up email templates for Vens Jaya Computindo (VJC).
 *
 * Supported variables (replaced at send time):
 * - {{businessName}} — name of the target business
 * - {{city}}         — city / area of the target business
 * - {{senderPhone}}  — VJC contact number (+62 851 7303 8819)
 */

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textToHtml(text: string): string {
  return text
    .split(/\n\n+/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br/>")}</p>`)
    .join("\n");
}

interface TemplateDraft {
  id: string;
  name: string;
  subject: string;
  bodyText: string;
  category: EmailTemplateItem["category"];
}

const DEFAULT_VARIABLES = ["{{businessName}}", "{{city}}", "{{senderPhone}}"];

function build(draft: TemplateDraft): EmailTemplateItem {
  return {
    ...draft,
    bodyHtml: textToHtml(draft.bodyText),
    variables: DEFAULT_VARIABLES,
  };
}

export const EMAIL_TEMPLATES: EmailTemplateItem[] = [
  build({
    id: "cold-gudang-logistik",
    name: "Cold Outreach — Gudang/Logistik",
    subject: "CCTV Anti-Bobot untuk Gudang {{city}} — Vens Jaya Computindo",
    category: "cold-outreach",
    bodyText: `Yth. Tim Operasional {{businessName}},

Banyak gudang dan hub logistik di {{city}} kehilangan stok bukan karena pencurian besar, tetapi karena blind spot: area unloading, lorong rak, dan pintu servis yang tidak termonitor.

Vens Jaya Computindo (VJC) memasang sistem CCTV untuk gudang dan logistik dengan:
- Kamera night vision & time-lapse untuk area unloading
- Penyimpanan rekaman 30 hari di NVR/cloud
- Alarm gerakan & notifikasi real-time ke HP tim Anda

Investasi satu titik kamera biasanya tertutup oleh penghematan dari satu insiden stok hilang saja. Kami siap survey lokasi {{businessName}} secara gratis.

Balas email ini atau hubungi kami di {{senderPhone}} untuk jadwalkan survey minggu ini.

Salam,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-kantor",
    name: "Cold Outreach — Kantor",
    subject: "Lingkungan Kerja Lebih Aman untuk {{businessName}} di {{city}}",
    category: "cold-outreach",
    bodyText: `Yth. Manajer Umum {{businessName}},

Kantor yang aman bukan hanya soal CCTV di lobi — tetapi juga akses ruang arsip, server room, area parkir, dan aktivitas luar jam kerja.

Vens Jaya Computindo (VJC) membantu perusahaan di {{city}} dengan:
- CCTV HD/4K resolusi tinggi untuk lobi, koridor & parkiran
- Integrasi access control (fingerprint/face recognition)
- Monitoring jarak jauh lewat aplikasi, rekaman tersimpan aman

Pemasangan rapi tanpa merusak interior kantor, plus garansi dan layanan maintenance berkala.

Mau demo singkat 15 menit tentang setup yang kami pasang di kantor di {{city}}? Hubungi kami di {{senderPhone}}.

Salam,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-ruko-toko",
    name: "Cold Outreach — Ruko/Toko",
    subject: "Toko {{businessName}} Ramai tapi Rawan? CCTV Murah & Anti-Gagal",
    category: "cold-outreach",
    bodyText: `Yth. Pemilik {{businessName}},

Ruko dan toko di {{city}} menghadapi risiko yang sama: karyawan tidak disiplin, kembalian kasir selisih, dan maling yang datang saat sepi. Semua bisa dipantau lewat kamera.

Vens Jaya Computindo (VJC) menawarkan paket CCTV khusus ruko/toko:
- 4–8 kamera full HD, termasuk 1 kamera cash counter
- Bisa dilihat dari HP Anda kapan saja, di mana saja
- Rekaman otomatis tersimpan 30 hari

Harga paketnya lebih ringan dari gaji satu keamanan, dan bisa dicicil. Kami banyak membantu pemilik ruko di {{city}}.

Cek harga paket yang cocok untuk {{businessName}}? Chat/konfirmasi ke {{senderPhone}} hari ini — gratis survey.

Salam,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-klinik-rs",
    name: "Cold Outreach — Klinik/RS",
    subject: "Keamanan & Dokumentasi Medis: CCTV untuk {{businessName}}",
    category: "cold-outreach",
    bodyText: `Yth. Pimpinan Klinik/RS {{businessName}},

Fasilitas kesehatan di {{city}} punya dua kebutuhan keamanan sekaligus: melindungi pasien dan staf, serta menjaga rekaman dokumentasi insiden tetap sah dan bisa diakses cepat.

Vens Jaya Computindo (VJC) menangani instalasi CCTV untuk klinik dan rumah sakit dengan:
- Kamera untuk IGD, koridor, farmasi, area rawat inap & lobi
- Retensi rekaman panjang (30–90 hari) sesuai kebutuhan audit
- Akses terbatas per unit manajemen, menjaga privasi pasien

Kami paham sensitivitas fasilitas medis — instalasi rapi, data rekaman terenkripsi, dan SLA maintenance jelas.

Berminat menerima proposal teknis gratis untuk {{businessName}}? Hubungi {{senderPhone}} dan tim kami akan jadwalkan konsultasi.

Salam hormat,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-sekolah",
    name: "Cold Outreach — Sekolah",
    subject: "Sekolah Aman untuk Orang Tua: CCTV untuk {{businessName}}",
    category: "cold-outreach",
    bodyText: `Yth. Kepala Sekolah {{businessName}},

Kepercayaan orang tua adalah aset terbesar sekolah. Setelah beberapa kasus perundungan di area sekolah yang terekam CCTV, semakin banyak orang tua di {{city}} yang bertanya: "Sekolah anak saya sudah terpasang CCTV belum?"

Vens Jaya Computindo (VJC) membantu sekolah dan kampus dengan:
- CCTV di gerbang, koridor, kantin, playground & area parkir siswa
- Area kamera di toilet/kantin disesuaikan untuk menjaga privasi
- Fitur time-lapse untuk area ramai, memudahkan pencarian rekaman

Biaya paketnya bisa disesuaikan dengan anggaran BOS/komite sekolah, dan kami menyediakan opsi bertahap per gedung.

Boleh kami kirimkan contoh hasil rekaman dan proposal untuk {{businessName}}? Hubungi kami di {{senderPhone}}.

Salam pendidikan,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-restoran-kafe",
    name: "Cold Outreach — Restoran/Kafe",
    subject: "CCTV Anti-Maling & Anti-Complain untuk Restoran/Kafe di {{city}}",
    category: "cold-outreach",
    bodyText: `Yth. Owner {{businessName}},

Di bisnis F&B, satu klaim "barang tidak diantar" atau selisih kasir bisa menggerus margin bulanan. CCTV yang tepat menyelesaikan dua masalah sekaligus: bukti objektif dan pengawasan dapur.

Vens Jaya Computindo (VJC) memasang sistem untuk restoran dan kafe di {{city}}:
- Kamera dapur (anti-uap/anti-panas) + kamera kasir
- Kamera outdoor anti-air untuk area outdoor & parkiran
- Pantau dari HP saat kafe ramai atau Anda sedang di luar kota

Pemasangan cepat 1–2 hari, desain kabel rapi, tidak merusak nuansa tempat. Banyak owner di {{city}} puas dan merekomendasikan ke rekan F&B-nya.

Mau lihat contoh setup kamera dapur dari proyek kami? Balas email ini atau WA ke {{senderPhone}}.

Salam sukses,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-pabrik",
    name: "Cold Outreach — Pabrik",
    subject: "Safety & Anti-Kejadian: CCTV Industri untuk Pabrik di {{city}}",
    category: "cold-outreach",
    bodyText: `Yth. Plant Manager {{businessName}},

Di lingkungan pabrik, CCTV bukan sekadar anti-maling — ini alat K3 (Keselamatan & Kesehatan Kerja). Insiden di area produksi yang terekam membantu investigasi cepat dan mengurangi sengketa.

Vens Jaya Computindo (VJC) berpengalaman memasang sistem CCTV industri di {{city}}:
- Kamera tahan debu & getaran (IP66/IP67) untuk area produksi
- Area gudang, gerbang kendaraan, dan akses bahan kimia
- Integrasi alarm kebakaran & notifikasi ke control room
- Penyimpanan on-premise NVR redundant, akses sesuai hierarchy

Tim engineer kami memahami kebutuhan jaringan plant, sehingga instalasi tidak mengganggu produksi.

Siap untuk audit keamanan gratis di pabrik Anda? Hubungi {{senderPhone}} untuk jadwalkan kunjungan engineer kami.

Hormat kami,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "cold-perumahan-cluster",
    name: "Cold Outreach — Perumahan/Cluster",
    subject: "Cluster {{city}} yang Aman: CCTV Gerbang & Tower untuk Warga",
    category: "cold-outreach",
    bodyText: `Yth. Panitia Penggalangan / Manajemen {{businessName}},

Keamanan adalah faktor nomor satu bagi calon pembeli cluster baru — dan faktor yang paling dikeluhkan warga cluster lama. CCTV di pos satpam, gerbang utama, dan jalan cluster menjawab keduanya.

Vens Jaya Computindo (VJC) menyediakan paket CCTV khusus perumahan dan cluster di {{city}}:
- Kamera gerbang dengan ANPR (read plat nomor)
- Kamera jalan cluster & area playground, night vision jernih
- Paket per-fase sesuai jumlah unit & kemampuan iuran warga
- Opsi pendanaan via dana kelolaan/panitia, dengan skema transparan

Kami sudah membantu beberapa cluster di Jabodetabek dan dapat menyediakan referensi.

Boleh kami jadwalkan presentasi singkat 30 menit untuk panitia {{businessName}}? Hubungi kami di {{senderPhone}}.

Salam,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "followup-1",
    name: "Follow-up 1 — 3 Hari",
    subject: "Re: Keamanan CCTV untuk {{businessName}}",
    category: "follow-up",
    bodyText: `Yth. Tim {{businessName}},

Saya mengikuti up email sebelumnya tentang solusi CCTV dan keamanan untuk {{businessName}} di {{city}}. Saya paham jadwal Anda padat, jadi izin ringkas:

1. Kami survey lokasi GRATIS tanpa komitmen.
2. Estimasi harga di hari yang sama setelah survey.
3. Garansi perangkat + service maintenance berkala.

Banyak klien di {{city}} memulai dari satu titik kamera, lalu memperluas setelah melihat hasilnya.

Apakah hari Selasa atau Kamis besok Anda sempat 20 menit untuk konsultasi singkat via telepon?

Salam,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
  build({
    id: "followup-2",
    name: "Follow-up 2 — 7 Hari (Closing)",
    subject: "Penawaran Terakhir untuk {{businessName}} — Diskon Survey + Instalasi",
    category: "follow-up",
    bodyText: `Yth. Pimpinan {{businessName}},

Ini email terakhir dari kami minggu ini, agar tidak mengganggu inbox Anda. Kami masih ingin membantu {{businessName}} di {{city}} merasa aman, dan kami siapkan penawaran khusus:

- Diskon 15% biaya instalasi untuk 10 klien pertama bulan ini
- Survey + estimasi harga GRATIS
- Bonus 1 kamera tambahan jika paket 8 kamera ke atas

Setelah tanggal ini, harga kembali normal sesuai daftar harga.

Jika Anda tertarik, cukup balas "TERTARIK" atau kirim WA ke {{senderPhone}}, dan kami langsung proses dengan prioritas.

Terima kasih,
Tim Vens Jaya Computindo (VJC)
Telepon/WhatsApp: {{senderPhone}}`,
  }),
];
