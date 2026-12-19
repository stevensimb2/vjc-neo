export interface SecurityPackage {
  id: string;
  slug: string;
  category: "Rumah" | "Kantor" | "Gudang" | "Ruko";
  name: string;
  badge?: string;
  tagline: string;
  priceLabel: string;
  priceNumeric: number;
  cameraSpec: string;
  highlightSummary: string;
  features: string[];
  whatsappMessage: string;
  featured?: boolean;
}

export interface CoverageArea {
  name: string;
  region: string;
  districts: string;
  focus: string;
}

export interface AdvantageItem {
  id: string;
  title: string;
  description: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export const SECURITY_PACKAGES: SecurityPackage[] = [
  {
    id: "paket-rumah",
    slug: "paket-cctv-rumah",
    category: "Rumah",
    name: "Paket CCTV Rumah 4 Kamera",
    badge: "Paling Populer",
    tagline: "Pantau keluarga, pagar, dan garasi 24 jam langsung dari HP.",
    priceLabel: "Mulai Rp 3.450.000",
    priceNumeric: 3450000,
    cameraSpec: "4 Kamera Full HD 2MP / ColorVu Night Vision",
    highlightSummary: "Sudah termasuk perangkat lengkap, kabel rapi, dan setting aplikasi HP.",
    features: [
      "4 Kamera Indoor/Outdoor Full HD 1080p (jernih siang & malam)",
      "1 Unit DVR 4 Channel + Harddisk Surveillance 1TB",
      "Kabel Coaxial + Power hingga 60 meter & konektor standar proyek",
      "Instalasi rapi oleh teknisi in-house VJC",
      "Setting pantau real-time via smartphone Android & iOS",
      "Garansi resmi perangkat & garansi instalasi",
    ],
    whatsappMessage:
      "Halo Vens Jaya Computindo (VJC), saya tertarik dengan Paket CCTV Rumah 4 Kamera. Boleh konsultasi dan jadwalkan survey lokasi gratis?",
    featured: true,
  },
  {
    id: "paket-ruko",
    slug: "paket-cctv-alarm-ruko",
    category: "Ruko",
    name: "Paket CCTV & Alarm Ruko",
    badge: "Rekomendasi Usaha",
    tagline: "Amankan area kasir, etalase, dan pintu rolling door dari pembobolan.",
    priceLabel: "Mulai Rp 4.950.000",
    priceNumeric: 4950000,
    cameraSpec: "4–6 Kamera Audio + Panel Alarm Sensor Pintu",
    highlightSummary: "Kombinasi CCTV rekam suara kasir dan alarm peringatan dini saat toko tutup.",
    features: [
      "4 Kamera 2MP–5MP dengan mikrofon internal (area kasir & pintu masuk)",
      "1 Set Alarm Pintar (panel utama, sensor pintu/jendela, sensor gerak PIR, sirine)",
      "DVR/NVR + Harddisk Surveillance 1TB–2TB tahan rekam 24/7",
      "Notifikasi instan ke HP bila sensor pintu/gerak aktif di luar jam buka",
      "Instalasi kabel tersembunyi menggunakan pipa conduit rapi",
      "Training penggunaan & dukungan purna jual cepat",
    ],
    whatsappMessage:
      "Halo Vens Jaya Computindo (VJC), saya ingin tanya detail Paket CCTV & Alarm untuk Ruko/Toko saya.",
  },
  {
    id: "paket-kantor",
    slug: "paket-cctv-kantor",
    category: "Kantor",
    name: "Paket CCTV IP Camera Kantor",
    badge: "Standar Korporat",
    tagline: "Pengawasan ruang kerja, resepsionis, ruang server, dan akses karyawan.",
    priceLabel: "Mulai Rp 7.850.000",
    priceNumeric: 7850000,
    cameraSpec: "8 Kamera IP PoE 4MP + NVR & Switch PoE",
    highlightSummary: "Sistem jaringan IP Camera modern dengan detail tajam dan integrasi Access Control.",
    features: [
      "8 IP Camera PoE 4MP Super HD (wide angle untuk ruang kerja & koridor)",
      "1 Unit NVR 8 Channel + PoE Switch + Harddisk Surveillance 2TB",
      "Kabel LAN Cat6 berkualitas tinggi dengan manajemen jalur rapi",
      "Akses multi-user untuk manajemen via HP, laptop, dan monitor sentral",
      "Opsi integrasi Access Control pintu & mesin absensi wajah/sidik jari",
      "Dokumentasi topologi titik kamera & garansi resmi + SLA maintenance",
    ],
    whatsappMessage:
      "Halo Vens Jaya Computindo (VJC), kami butuh penawaran Paket CCTV IP Camera untuk kantor. Bisa jadwalkan survey?",
  },
  {
    id: "paket-gudang",
    slug: "paket-cctv-gudang",
    category: "Gudang",
    name: "Paket CCTV & Perimeter Gudang",
    badge: "Heavy Duty",
    tagline: "Cakupan area luas, loading dock, stok barang, dan keamanan perimeter pabrik.",
    priceLabel: "Mulai Rp 14.500.000",
    priceNumeric: 14500000,
    cameraSpec: "16 Kamera IP Outdoor IP67 + NVR & Storage Besar",
    highlightSummary: "Dirancang untuk area industri, gudang logistik, dan pabrik dengan jangkauan malam jauh.",
    features: [
      "16 IP Camera 4MP–5MP tahan cuaca (IP67) dengan IR / ColorVu jarak jauh",
      "NVR 16 Channel + Harddisk Enterprise Surveillance 4TB–8TB",
      "Deteksi gerak pintar (Human & Vehicle Detection) di area bongkar muat",
      "Penarikan kabel industrial grade (conduit / tray / fiber optik opsional)",
      "Integrasi alarm perimeter & layar monitoring ruang sekuriti",
      "Survey teknis gratis, RAB transparan, dan kontrak maintenance berkala",
    ],
    whatsappMessage:
      "Halo Vens Jaya Computindo (VJC), kami memerlukan solusi pemasangan CCTV untuk Gudang/Pabrik. Mohon info penawaran dan jadwal survey.",
  },
];

export const ADDITIONAL_SERVICES = [
  {
    title: "Sistem Alarm Anti-Maling & Sensor Pintar",
    description:
      "Panel alarm nirkabel maupun kabel dengan sensor pintu, sensor gerak PIR, sirine, serta notifikasi langsung ke ponsel Anda.",
  },
  {
    title: "Access Control & Absensi Biometrik",
    description:
      "Pengamanan pintu kantor dan ruang server menggunakan kartu RFID, PIN, sidik jari, atau pengenalan wajah (Face Recognition).",
  },
  {
    title: "Upgrade, Perbaikan & Maintenance CCTV",
    description:
      "Peremajaan kamera buram, penggantian harddisk/DVR rusak, penataan ulang kabel, hingga kontrak perawatan berkala untuk perusahaan.",
  },
];

export const JABODETABEK_AREAS: CoverageArea[] = [
  {
    name: "Jakarta Selatan & Pusat",
    region: "DKI Jakarta",
    districts: "Kebayoran, Kemang, Pondok Indah, Cilandak, Tebet, Sudirman, Menteng, Tanah Abang",
    focus: "Perkantoran, hunian cluster, apartemen, restoran, dan ruko komersial.",
  },
  {
    name: "Jakarta Barat, Utara & Timur",
    region: "DKI Jakarta",
    districts: "Puri Indah, Kebon Jeruk, Pluit, PIK, Kelapa Gading, Sunter, Cakung, Cibubur",
    focus: "Ruko bisnis, gudang logistik, showroom, klinik, dan perumahan keluarga.",
  },
  {
    name: "Tangerang & Tangerang Selatan",
    region: "Banten",
    districts: "BSD City, Gading Serpong, Alam Sutera, Bintaro, Karawaci, Cikupa, Bandara",
    focus: "Perumahan modern, kantor cabang, pergudangan, dan kawasan industri.",
  },
  {
    name: "Bekasi & Cikarang",
    region: "Jawa Barat",
    districts: "Bekasi Barat, Harapan Indah, Summarecon Bekasi, Jababeka, MM2100, Lippo Cikarang",
    focus: "Pabrik, gudang distribusi, ruko niaga, serta perumahan keluarga.",
  },
  {
    name: "Depok",
    region: "Jawa Barat",
    districts: "Margonda, Cinere, Sawangan, Cimanggis, Beji, Sukmajaya, Bojongsari",
    focus: "Rumah tinggal, kos eksklusif, sekolah, klinik, dan tempat usaha.",
  },
  {
    name: "Bogor & Cibinong",
    region: "Jawa Barat",
    districts: "Kota Bogor, Sentul City, Cibinong, Gunung Putri, Cileungsi, Parung",
    focus: "Villa, perumahan, gudang industri Gunung Putri, dan area komersial.",
  },
];

export const VJC_ADVANTAGES: AdvantageItem[] = [
  {
    id: "survey-gratis",
    title: "Survey Lokasi & Konsultasi Gratis",
    description:
      "Tim teknis Vens Jaya Computindo datang langsung ke lokasi di Jabodetabek untuk memetakan sudut blind spot dan menyusun penawaran yang sesuai anggaran.",
  },
  {
    id: "instalasi-rapi",
    title: "Instalasi Rapi Standar Proyek",
    description:
      "Penarikan kabel menggunakan jalur tersembunyi dan pipa conduit rapi tanpa merusak estetika interior rumah, kantor, maupun ruko Anda.",
  },
  {
    id: "perangkat-original",
    title: "Perangkat Original & Bergaransi Resmi",
    description:
      "Kami hanya menggunakan kamera, DVR/NVR, dan harddisk khusus surveillance original dari merek tepercaya (Hikvision, Dahua, Ezviz, HiLook) bergaransi resmi.",
  },
  {
    id: "pantau-hp",
    title: "Pantau Live & Rekaman dari Smartphone",
    description:
      "Setiap pemasangan sudah termasuk konfigurasi aplikasi HP (Android & iOS) agar Anda bisa memantau lokasi kapan saja dan dari mana saja.",
  },
  {
    id: "teknisi-berpengalaman",
    title: "Teknisi In-House Profesional",
    description:
      "Dikerjakan oleh teknisi terlatih VJC dengan standar keselamatan kerja, pengetesan sudut pandang siang/malam, dan panduan penggunaan menyeluruh.",
  },
  {
    id: "dukungan-cepat",
    title: "Layanan Purna Jual & Support Responsif",
    description:
      "Didukung tim teknis yang mudah dihubungi via WhatsApp untuk bantuan setting ulang, pengecekan jaringan, hingga kunjungan maintenance terjadwal.",
  },
];

export const INSTALLATION_STEPS = [
  {
    step: "01",
    title: "Konsultasi & Survey Gratis",
    description:
      "Ceritakan kebutuhan properti Anda via WhatsApp atau formulir. Tim kami menjadwalkan survey lokasi gratis di area Jabodetabek.",
  },
  {
    step: "02",
    title: "Pemetaan Titik & Penawaran Transparan",
    description:
      "Kami menentukan titik kamera optimal tanpa blind spot serta memberikan rincian biaya transparan tanpa biaya tersembunyi.",
  },
  {
    step: "03",
    title: "Pemasangan Rapi & Cepat",
    description:
      "Teknisi VJC melakukan pemasangan kamera, penataan kabel conduit, pemasangan DVR/NVR, serta integrasi alarm/jaringan secara rapi.",
  },
  {
    step: "04",
    title: "Setting HP, Training & Garansi",
    description:
      "Kami memastikan aplikasi pantau HP berjalan lancar, melatih cara memutar ulang rekaman (playback), dan menyerahkan kartu garansi.",
  },
];

export const HOME_FAQS: FaqEntry[] = [
  {
    question: "Berapa biaya pasang CCTV di Vens Jaya Computindo?",
    answer:
      "Biaya pemasangan CCTV di Vens Jaya Computindo mulai dari Rp 3.450.000 untuk paket rumah 4 kamera lengkap (termasuk kamera, DVR, harddisk surveillance, kabel, jasa instalasi rapi, dan setting aplikasi HP). Harga final menyesuaikan jumlah titik, resolusi kamera (2MP hingga 4K/IP Camera), kapasitas penyimpanan, serta kondisi jalur kabel di lokasi.",
  },
  {
    question: "Apakah tersedia survey lokasi gratis sebelum pemasangan?",
    answer:
      "Ya, kami menyediakan layanan survey lokasi dan konsultasi gratis untuk wilayah Jakarta, Bogor, Depok, Tangerang, Tangerang Selatan, dan Bekasi. Saat survey, teknisi kami membantu menentukan posisi kamera terbaik, estimasi panjang kabel, serta rekomendasi tipe kamera indoor/outdoor.",
  },
  {
    question: "Apakah hasil rekaman CCTV bisa dipantau lewat HP dari luar kota?",
    answer:
      "Bisa. Selama lokasi pemasangan memiliki koneksi internet (Wi-Fi/LAN), seluruh sistem CCTV yang kami pasang dapat dipantau secara langsung (live view) maupun diputar ulang rekamannya (playback) dari smartphone Android, iPhone, atau laptop di mana saja.",
  },
  {
    question: "Berapa lama proses pemasangan CCTV berlangsung?",
    answer:
      "Untuk paket rumah atau ruko (2–8 kamera), pemasangan umumnya selesai dalam 1 hari kerja (sekitar 4–8 jam). Untuk proyek kantor besar, gudang, atau pabrik (16 kamera ke atas), estimasi waktu pengerjaan 2–4 hari kerja sesuai tingkat kerumitan jalur kabel.",
  },
  {
    question: "Apakah kamera tetap jelas saat malam hari atau kondisi gelap?",
    answer:
      "Ya. Kami menyediakan kamera dengan teknologi Infrared (IR) Night Vision maupun ColorVu/Full-Color yang mampu menampilkan gambar berwarna dan detail jelas meskipun pada kondisi minim cahaya di malam hari.",
  },
  {
    question: "Apakah ada garansi perangkat dan garansi jasa pemasangan?",
    answer:
      "Setiap instalasi dari Vens Jaya Computindo dilengkapi garansi resmi perangkat (umumnya 1–2 tahun tergantung merek/tipe) serta garansi jasa instalasi dan bantuan teknis bila terjadi kendala koneksi atau pengaturan aplikasi.",
  },
  {
    question: "Apakah VJC melayani perbaikan atau upgrade CCTV yang sudah terpasang?",
    answer:
      "Tentu. Selain pemasangan baru, tim kami melayani pengecekan kamera mati, penggantian harddisk atau DVR/NVR, perapian kabel, upgrade kamera analog lama ke kualitas Full HD/IP Camera, serta kontrak maintenance berkala untuk kantor dan gudang.",
  },
];

export const PROPERTY_TYPES = [
  "Rumah Tinggal",
  "Ruko / Toko",
  "Kantor / Gedung",
  "Gudang / Pabrik",
  "Sekolah / Klinik / Fasilitas Umum",
  "Lainnya",
] as const;

export const JABODETABEK_CITIES = [
  "Jakarta Selatan",
  "Jakarta Barat",
  "Jakarta Pusat",
  "Jakarta Timur",
  "Jakarta Utara",
  "Tangerang Selatan",
  "Tangerang",
  "Bekasi / Cikarang",
  "Depok",
  "Bogor / Cibinong",
  "Luar Jabodetabek",
] as const;
