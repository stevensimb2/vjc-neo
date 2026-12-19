import { PrismaClient, ArticleStatus } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile?.(".env");
  } catch {
    // .env is optional when env vars are injected externally
  }
}
if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    // .env.local is optional
  }
}

const prisma = new PrismaClient();

const ARTICLES = [
  {
    slug: "cara-pilih-cctv-untuk-rumah",
    title: "Cara Memilih CCTV untuk Rumah: Panduan Lengkap Keamanan VJC",
    metaTitle: "Panduan Memilih CCTV Rumah Terbaik di 2026",
    metaDescription: "Ingin rumah lebih aman? Pelajari cara memilih CCTV yang tepat untuk kebutuhan Anda dalam panduan lengkap dari Vens Jaya Computindo.",
    keywords: "cctv rumah, cara pilih cctv, keamanan rumah, cctv terbaik",
    category: "CCTV Rumah",
    contentMarkdown: `## Mengapa CCTV Penting untuk Rumah Anda?
Keamanan rumah adalah prioritas utama setiap keluarga. Dengan meningkatnya risiko tindak kejahatan seperti pencurian dan perampokan, memiliki sistem pengawasan yang andal adalah langkah preventif yang krusial. Vens Jaya Computindo (VJC) hadir untuk membantu Anda memilih solusi terbaik.

### Faktor Utama dalam Memilih CCTV
Saat memilih kamera CCTV untuk rumah, pertimbangkan hal berikut:
1. **Resolusi Kamera**: Minimal gunakan resolusi 1080p atau 2MP agar detail wajah pelaku dapat terlihat jelas.
2. **Kemampuan Night Vision**: Pastikan kamera memiliki sensor inframerah yang kuat untuk pengawasan di malam hari.
3. **Ketahanan Cuaca**: Untuk kamera luar ruangan (outdoor), pastikan memiliki rating IP66 atau lebih tinggi agar tahan air dan debu.
4. **Fitur Smart Home**: CCTV yang terhubung dengan HP memungkinkan Anda memantau rumah secara real-time dari mana saja melalui aplikasi.

### Tabel Perbandingan CCTV Rumah
| Fitur | CCTV Analog | CCTV IP (Digital) |
| :--- | :--- | :--- |
| Resolusi | Standar | Tinggi/4K |
| Kemudahan Instalasi | Mudah | Memerlukan setup jaringan |
| Harga | Terjangkau | Lebih tinggi |
| Akses Jarak Jauh | Terbatas | Sangat mudah |

### Kesimpulan
Memilih CCTV yang tepat tidak hanya soal harga, tetapi soal perlindungan aset dan keluarga Anda. Percayakan instalasi sistem keamanan Anda kepada tenaga ahli. Hubungi Vens Jaya Computindo (VJC) melalui WhatsApp di +62 851 7303 8819 untuk konsultasi gratis dan pemasangan profesional hari ini. Kami memastikan setiap sudut rumah Anda terlindungi dengan sempurna.`,
    faqJson: JSON.stringify([
        { question: "Apa resolusi CCTV minimal yang disarankan untuk rumah?", answer: "Kami menyarankan minimal 1080p atau 2MP agar detail gambar cukup jelas." },
        { question: "Bisakah CCTV diakses lewat HP?", answer: "Tentu, sistem CCTV modern saat ini mendukung pemantauan jarak jauh melalui aplikasi di HP." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "harga-pasang-cctv-jabodetabek",
    title: "Daftar Harga Pasang CCTV Jabodetabek 2026",
    metaTitle: "Daftar Harga Pasang CCTV Jabodetabek Terbaik",
    metaDescription: "Cari tahu estimasi biaya dan daftar harga pasang CCTV Jabodetabek dari Vens Jaya Computindo. Transparan, murah, dan profesional.",
    keywords: "harga pasang cctv, biaya instalasi cctv, cctv jabodetabek",
    category: "Paket & Harga",
    contentMarkdown: `## Berapa Biaya Pasang CCTV?
Biaya pasang CCTV sangat bervariasi tergantung pada jenis kamera, jumlah titik, dan kompleksitas instalasi. Vens Jaya Computindo berkomitmen memberikan harga transparan.

### Faktor Penentu Harga
- **Jenis Kamera**: CCTV IP biasanya lebih mahal daripada analog.
- **Jumlah Titik**: Semakin banyak titik, semakin panjang kabel yang diperlukan.
- **Kesulitan Medan**: Pemasangan di area sulit atau tinggi mungkin memerlukan biaya ekstra.

### Mengapa Memilih VJC?
Kami memberikan harga paket yang mencakup instalasi, setting aplikasi, dan garansi. Hubungi kami di +62 851 7303 8819 untuk penawaran harga terbaik.`,
    faqJson: JSON.stringify([
        { question: "Apakah harga sudah termasuk jasa pasang?", answer: "Ya, paket kami sudah termasuk biaya jasa instalasi profesional." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "cctv-kantor-gudang-industri",
    title: "Solusi CCTV Kantor, Gudang, dan Industri",
    metaTitle: "Jasa CCTV Kantor dan Gudang Terpercaya",
    metaDescription: "Amankan aset bisnis Anda dengan solusi CCTV kantor, gudang, dan industri dari Vens Jaya Computindo. Monitoring 24/7.",
    keywords: "cctv kantor, cctv gudang, cctv industri, keamanan bisnis",
    category: "CCTV Kantor/Gudang",
    contentMarkdown: `## Keamanan Bisnis adalah Investasi
Pencurian di lingkungan bisnis dapat menyebabkan kerugian finansial yang signifikan. CCTV membantu memantau aktivitas karyawan dan stok barang secara efektif. VJC ahli dalam merancang sistem keamanan berskala besar.

### Mengapa Butuh CCTV Profesional?
- **Pencegahan Pencurian**: Efek deteren bagi orang berniat jahat.
- **Monitoring Operasional**: Pantau produktivitas karyawan.
- **Bukti Kejadian**: Rekaman video berkualitas tinggi penting jika terjadi sesuatu.

Hubungi VJC di +62 851 7303 8819 untuk solusi keamanan bisnis Anda.`,
    faqJson: JSON.stringify([
        { question: "Bisakah CCTV VJC memantau stok gudang?", answer: "Tentu, kami dapat merancang penempatan kamera untuk visibilitas maksimal di area gudang." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "access-control-fingerprint-kantor",
    title: "Sistem Access Control Fingerprint untuk Kantor",
    metaTitle: "Jasa Pasang Access Control Fingerprint Kantor",
    metaDescription: "Tingkatkan keamanan pintu kantor dengan sistem access control fingerprint dari Vens Jaya Computindo. Efisien dan akurat.",
    keywords: "access control, fingerprint kantor, keamanan pintu",
    category: "Access Control",
    contentMarkdown: `## Modernisasi Keamanan Pintu
Penggunaan kunci manual sudah mulai ditinggalkan di perkantoran modern. Access control berbasis fingerprint atau kartu memberikan kontrol penuh atas siapa yang masuk ke area kantor Anda.

### Manfaat Access Control
- **Keamanan Tinggi**: Hanya akses terotorisasi yang bisa masuk.
- **Manajemen Absensi**: Terintegrasi dengan sistem absensi karyawan.
- **Catatan Keluar Masuk**: Semua data tersimpan dengan aman.

Untuk kebutuhan access control, konsultasikan dengan VJC di +62 851 7303 8819.`,
    faqJson: JSON.stringify([
        { question: "Apakah access control ini bisa disambungkan ke CCTV?", answer: "Ya, kami bisa mengintegrasikan access control dengan sistem CCTV Anda." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "alarm-keamanan-rumah-anti-curian",
    title: "Sistem Alarm Keamanan Rumah Anti-Curanmor",
    metaTitle: "Jasa Pasang Alarm Keamanan Rumah",
    metaDescription: "Proteksi rumah Anda dengan alarm anti-maling dari Vens Jaya Computindo. Notifikasi instan ke HP Anda.",
    keywords: "alarm keamanan, alarm rumah, anti maling, sistem keamanan",
    category: "Alarm Keamanan",
    contentMarkdown: `## Proteksi Maksimal dengan Alarm
CCTV berfungsi merekam, namun alarm berfungsi memberikan peringatan dini saat terjadi upaya penerobosan. Kombinasi keduanya adalah sistem keamanan terbaik.

### Mengapa Alarm VJC?
- **Sensor Sensitif**: Mendeteksi pintu/jendela yang dibuka paksa.
- **Notifikasi Instan**: Alarm berbunyi dan pesan terkirim ke HP Anda.
- **Mudah Digunakan**: Sistem yang simpel namun sangat efektif.

Hubungi VJC di +62 851 7303 8819 untuk pemasangan alarm rumah.`,
    faqJson: JSON.stringify([
        { question: "Apakah alarm bisa mendeteksi saat tidak ada orang di rumah?", answer: "Ya, alarm akan aktif 24/7 dan memberikan peringatan segera saat terdeteksi upaya penerobosan." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "cctv-wireless-tanpa-kabel",
    title: "CCTV Wireless: Solusi Tanpa Kabel untuk Rumah",
    metaTitle: "Pasang CCTV Tanpa Kabel Terbaik",
    metaDescription: "Praktis dan estetik! Pasang CCTV wireless tanpa kabel dengan jasa dari Vens Jaya Computindo. Solusi modern untuk rumah Anda.",
    keywords: "cctv wireless, cctv tanpa kabel, instalasi cctv",
    category: "CCTV Rumah",
    contentMarkdown: `## Kemudahan CCTV Wireless
Bagi Anda yang tidak ingin dinding rumah dirusak oleh kabel-kabel panjang, CCTV wireless adalah solusi terbaik. Menggunakan koneksi Wi-Fi untuk transmisi data.

### Kelebihan CCTV Wireless VJC
- **Estetika**: Tidak ada kabel berseliweran di dinding.
- **Pemasangan Cepat**: Proses instalasi jauh lebih cepat.
- **Fleksibel**: Mudah dipindahkan jika diperlukan.

Konsultasikan kebutuhan CCTV wireless Anda dengan VJC di +62 851 7303 8819.`,
    faqJson: JSON.stringify([
        { question: "Apakah CCTV wireless stabil?", answer: "Selama jaringan Wi-Fi Anda kuat dan stabil, CCTV wireless akan berfungsi dengan optimal." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "paket-cctv-4-kamera-rumah",
    title: "Paket CCTV 4 Kamera untuk Rumah Minimalis",
    metaTitle: "Paket CCTV 4 Kamera Harga Terjangkau",
    metaDescription: "Dapatkan perlindungan penuh dengan paket CCTV 4 kamera dari Vens Jaya Computindo. Cocok untuk rumah minimalis.",
    keywords: "paket cctv 4 kamera, cctv rumah, harga cctv",
    category: "Paket & Harga",
    contentMarkdown: `## Paket CCTV 4 Kamera Paling Dicari
Untuk rumah berukuran sedang, 4 kamera adalah jumlah ideal untuk mencakup area depan, belakang, dan sisi samping rumah. VJC menawarkan paket hemat untuk kebutuhan ini.

### Apa Saja yang Didapat?
- 4 unit kamera CCTV berkualitas tinggi.
- 1 unit DVR/NVR untuk penyimpanan.
- Kabel dan konektor standar.
- Jasa instalasi dan konfigurasi HP.

Segera hubungi VJC di +62 851 7303 8819 untuk mendapatkan penawaran paket ini.`,
    faqJson: JSON.stringify([
        { question: "Apakah paket sudah termasuk hardisk?", answer: "Ya, paket kami sudah termasuk penyimpanan untuk merekam video." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "jasa-pasang-cctv-jakarta-selatan",
    title: "Jasa Pasang CCTV Jakarta Selatan Profesional",
    metaTitle: "Jasa Pasang CCTV Jakarta Selatan",
    metaDescription: "Butuh jasa pasang CCTV di Jakarta Selatan? Vens Jaya Computindo siap membantu Anda dengan teknisi profesional.",
    keywords: "cctv jakarta selatan, jasa pasang cctv jakarta selatan",
    category: "Area Jabodetabek",
    contentMarkdown: `## Solusi Keamanan di Jakarta Selatan
Jakarta Selatan merupakan area padat dengan banyak perumahan elit dan perkantoran. Kami hadir sebagai mitra terpercaya untuk instalasi keamanan di wilayah ini.

### Wilayah Layanan Jakarta Selatan
Kami melayani seluruh kecamatan: Kebayoran Baru, Setiabudi, Mampang Prapatan, Tebet, Pasar Minggu, Cilandak, Pancoran, dan Jagakarsa.

Hubungi VJC di +62 851 7303 8819 sekarang untuk penjadwalan.`,
    faqJson: JSON.stringify([
        { question: "Apakah VJC melayani jasa perbaikan CCTV di Jaksel?", answer: "Ya, kami melayani perbaikan dan maintenance untuk semua merk CCTV di Jakarta Selatan." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "jasa-pasang-cctv-jakarta",
    title: "Jasa Pasang CCTV Seluruh Wilayah Jakarta",
    metaTitle: "Jasa Pasang CCTV Jakarta Terpercaya",
    metaDescription: "Layanan jasa pasang CCTV profesional di Jakarta Pusat, Barat, Utara, dan Timur oleh Vens Jaya Computindo.",
    keywords: "cctv jakarta, pasang cctv jakarta",
    category: "Area Jabodetabek",
    contentMarkdown: `## Cakupan Layanan VJC di Jakarta
Sebagai perusahaan yang berbasis di Jabodetabek, kami mencakup seluruh wilayah Jakarta. Apapun kebutuhan keamanan Anda, VJC siap memberikan solusi terbaik.

### Mengapa VJC?
- Teknisi yang berpengalaman di lapangan.
- Kualitas pengerjaan yang rapi.
- Harga kompetitif dan transparan.

Hubungi kami di +62 851 7303 8819.`,
    faqJson: JSON.stringify([
        { question: "Apakah VJC melayani perusahaan besar di Jakarta?", answer: "Ya, kami melayani mulai dari perumahan pribadi hingga perusahaan besar di seluruh Jakarta." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "jasa-pasang-cctv-depok-bogor",
    title: "Jasa Pasang CCTV Depok & Bogor",
    metaTitle: "Jasa Pasang CCTV Depok dan Bogor",
    metaDescription: "Vens Jaya Computindo hadir untuk memenuhi kebutuhan keamanan properti Anda di Depok dan Bogor.",
    keywords: "cctv depok, cctv bogor, jasa pasang cctv",
    category: "Area Jabodetabek",
    contentMarkdown: `## Keamanan untuk Depok & Bogor
Area Depok dan Bogor seringkali memiliki karakteristik properti yang luas. VJC memiliki tim khusus yang siap melayani area ini dengan cepat.

### Kenapa Memilih Kami?
Kami memahami karakteristik area Depok dan Bogor dan memberikan solusi keamanan yang paling efisien untuk Anda.

Segera hubungi VJC di +62 851 7303 8819 untuk konsultasi.`,
    faqJson: JSON.stringify([
        { question: "Berapa lama estimasi waktu pengerjaan di Depok?", answer: "Rata-rata instalasi untuk rumah standar di Depok memakan waktu 1 hari kerja." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "jasa-pasang-cctv-tangerang-bekasi",
    title: "Jasa Pasang CCTV Tangerang & Bekasi",
    metaTitle: "Jasa Pasang CCTV Tangerang dan Bekasi",
    metaDescription: "Layanan pasang CCTV handal di wilayah Tangerang dan Bekasi oleh Vens Jaya Computindo. Cepat, tepat, dan aman.",
    keywords: "cctv tangerang, cctv bekasi, jasa pasang cctv",
    category: "Area Jabodetabek",
    contentMarkdown: `## Solusi Keamanan Tangerang & Bekasi
Kawasan industri dan pemukiman padat di Tangerang dan Bekasi memerlukan sistem keamanan yang tangguh. VJC menyediakan paket CCTV yang disesuaikan dengan kebutuhan area ini.

### Mengapa VJC?
Kami menjamin kepuasan pelanggan dengan teknisi yang berpengalaman di bidang keamanan CCTV selama bertahun-tahun.

Hubungi VJC di +62 851 7303 8819 untuk penawaran menarik.`,
    faqJson: JSON.stringify([
        { question: "Bagaimana cara memesan jasa pasang CCTV?", answer: "Hubungi kami di WhatsApp +62 851 7303 8819 untuk konsultasi dan penjadwalan." }
    ]),
    status: ArticleStatus.PUBLISHED,
  },
  {
    slug: "perawatan-cctv-dan-service-jabodetabek",
    title: "Perawatan & Service CCTV di Jabodetabek",
    metaTitle: "Jasa Service CCTV Jabodetabek",
    metaDescription: "Butuh perawatan atau perbaikan CCTV di Jabodetabek? Vens Jaya Computindo siap membantu Anda dengan layanan cepat.",
    keywords: "service cctv, perawatan cctv, perbaikan cctv jabodetabek",
    category: "Paket & Harga",
    contentMarkdown: `## Pentingnya Perawatan CCTV
CCTV yang tidak dirawat akan mengalami penurunan performa, seperti gambar buram, koneksi terputus, atau hardisk rusak. VJC menyediakan jasa perawatan berkala.

### Layanan Kami
- Pembersihan lensa kamera.
- Pengecekan koneksi kabel dan power.
- Perbaikan/service DVR/NVR.
- Update firmware.

Hubungi VJC di +62 851 7303 8819 untuk layanan service CCTV Anda.`,
    faqJson: JSON.stringify([
        { question: "Seberapa sering CCTV perlu diservis?", answer: "Disarankan untuk melakukan pengecekan setiap 6 bulan sekali agar performa tetap optimal." }
    ]),
    status: ArticleStatus.PUBLISHED,
  }
];

const TARGET_AREA_BY_SLUG: Record<string, string> = {
  "jasa-pasang-cctv-jakarta-selatan": "Jakarta Selatan",
  "jasa-pasang-cctv-jakarta": "Jakarta",
  "jasa-pasang-cctv-depok-bogor": "Depok & Bogor",
  "jasa-pasang-cctv-tangerang-bekasi": "Tangerang & Bekasi",
};

async function main() {
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error(
      "DATABASE_URL is not set. Configure .env or export DATABASE_URL before running prisma/seed-articles.ts."
    );
  }

  let count = 0;
  for (const article of ARTICLES) {
    const targetArea = TARGET_AREA_BY_SLUG[article.slug] || "Jabodetabek";
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        metaTitle: article.metaTitle,
        metaDescription: article.metaDescription,
        keywords: article.keywords,
        category: article.category,
        contentMarkdown: article.contentMarkdown,
        faqJson: article.faqJson,
        status: article.status,
        targetArea,
      },
      create: {
        slug: article.slug,
        title: article.title,
        metaTitle: article.metaTitle,
        metaDescription: article.metaDescription,
        keywords: article.keywords,
        category: article.category,
        contentMarkdown: article.contentMarkdown,
        faqJson: article.faqJson,
        status: article.status,
        targetArea,
      },
    });
    count += 1;
  }

  console.log(`[seed-articles] Upserted ${count} articles successfully.`);
}

main()
  .catch((error: unknown) => {
    console.error("[seed-articles] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
