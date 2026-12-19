import type { ServiceAreaItem } from "../types/content";

export interface ServiceAreaFaq {
  question: string;
  answer: string;
}

export interface ServiceAreaData extends ServiceAreaItem {
  /** Overpass API bounding box: [south, west, north, east] */
  bounds: [number, number, number, number];
  kecamatan: string[];
  faqs: ServiceAreaFaq[];
}

export const SERVICE_AREAS: ServiceAreaData[] = [
  {
    slug: "jakarta-selatan",
    name: "Jakarta Selatan",
    province: "DKI Jakarta",
    region: "Jabodetabek",
    description: "Vens Jaya Computindo menyediakan layanan instalasi CCTV profesional dan sistem keamanan untuk properti perumahan dan perkantoran di seluruh wilayah Jakarta Selatan.",
    highlights: ["Layanan instalasi cepat", "Teknisi berpengalaman", "Garansi pengerjaan"],
    isPrimary: true,
    bounds: [-6.22, 106.78, -6.13, 106.92],
    kecamatan: ["Kebayoran Baru", "Setiabudi", "Tebet", "Mampang Prapatan", "Pasar Minggu", "Cilandak", "Pancoran", "Jagakarsa"],
    faqs: [
      { question: "Apakah VJC melayani instalasi CCTV di area Kebayoran Baru?", answer: "Ya, kami melayani seluruh kecamatan di Jakarta Selatan termasuk Kebayoran Baru dengan layanan yang cepat dan profesional." }
    ]
  },
  {
    slug: "jakarta-pusat",
    name: "Jakarta Pusat",
    province: "DKI Jakarta",
    region: "Jabodetabek",
    description: "Layanan keamanan VJC mencakup seluruh wilayah Jakarta Pusat, dari gedung komersial hingga perumahan elit.",
    highlights: ["Solusi keamanan gedung", "Sistem cctv terintegrasi"],
    bounds: [-6.17, 106.80, -6.10, 106.90],
    kecamatan: ["Gambir", "Tanah Abang", "Menteng", "Senen", "Sawah Besar", "Cempaka Putih", "Kemayoran", "Duri"],
    faqs: [
      { question: "Berapa lama proses instalasi CCTV untuk kantor di Menteng?", answer: "Proses instalasi umumnya selesai dalam 1-2 hari kerja tergantung pada kompleksitas sistem." }
    ]
  },
  {
    slug: "jakarta-barat",
    name: "Jakarta Barat",
    province: "DKI Jakarta",
    region: "Jabodetabek",
    description: "Solusi CCTV dan keamanan terbaik untuk area Jakarta Barat dari Vens Jaya Computindo.",
    highlights: ["Sistem cctv toko", "Instalasi ruko"],
    bounds: [-6.19, 106.67, -6.07, 106.83],
    kecamatan: ["Tambora", "Taman Sari", "Grogol Petamburan", "Kebayoran Lama", "Cengkareng", "Kembangan", "Palmerah", "Kalideres"],
    faqs: [
      { question: "Apakah VJC melayani pemasangan CCTV di gudang kawasan Jakarta Barat?", answer: "Tentu, kami memiliki pengalaman luas dalam instalasi CCTV untuk gudang dan fasilitas industri di Jakarta Barat." }
    ]
  },
  {
    slug: "jakarta-utara",
    name: "Jakarta Utara",
    province: "DKI Jakarta",
    region: "Jabodetabek",
    description: "Layanan pasang CCTV VJC untuk area Jakarta Utara, termasuk kawasan pelabuhan dan perumahan elit.",
    highlights: ["Keamanan properti", "Sistem cctv berkualitas"],
    bounds: [-6.12, 106.84, -6.01, 107.05],
    kecamatan: ["Penjaringan", "Kelapa Gading", "Koja", "Tanjung Priok", "Cilincing", "Pademangan"],
    faqs: [
      { question: "Bisakah CCTV VJC diakses melalui HP dari luar kota?", answer: "Tentu, semua sistem kami mendukung fitur akses jarak jauh via aplikasi mobile." }
    ]
  },
  {
    slug: "jakarta-timur",
    name: "Jakarta Timur",
    province: "DKI Jakarta",
    region: "Jabodetabek",
    description: "Jasa pasang CCTV Vens Jaya Computindo yang handal di wilayah Jakarta Timur.",
    highlights: ["Solusi rumah aman", "Instalasi ruko"],
    bounds: [-6.24, 106.87, -6.11, 106.99],
    kecamatan: ["Cakung", "Duren Sawit", "Kramat Jati", "Matraman", "Jatinegara", "Makasar", "Cipayung", "Pulo Gadung"],
    faqs: [
      { question: "Apakah ada biaya survei lokasi untuk Jakarta Timur?", answer: "Kami menyediakan survei lokasi gratis untuk setiap pemesanan paket instalasi CCTV." }
    ]
  },
  {
    slug: "bogor",
    name: "Bogor",
    province: "Jawa Barat",
    region: "Jabodetabek",
    description: "VJC menyediakan layanan keamanan profesional untuk wilayah kota dan kabupaten Bogor.",
    highlights: ["Sistem keamanan villa", "Instalasi rumah"],
    bounds: [-6.66, 106.76, -6.54, 106.88],
    kecamatan: ["Bogor Tengah", "Bogor Selatan", "Bogor Timur", "Bogor Barat", "Bogor Utara", "Tanah Sareal", "Babakan Madang", "Cipaku"],
    faqs: [
      { question: "Apakah VJC melayani area puncak Bogor?", answer: "Kami melayani area Bogor secara luas termasuk kawasan Puncak untuk pemasangan CCTV villa." }
    ]
  },
  {
    slug: "depok",
    name: "Depok",
    province: "Jawa Barat",
    region: "Jabodetabek",
    description: "Layanan pasang CCTV terpercaya untuk perumahan dan kampus di Depok oleh Vens Jaya Computindo.",
    highlights: ["Solusi perumahan", "Instalasi kantor"],
    bounds: [-6.36, 106.77, -6.28, 106.88],
    kecamatan: ["Pancoran Mas", "Beji", "Sukmajaya", "Cimanggis", "Cipayung", "Cilodong", "Tapos", "Bojongsari"],
    faqs: [
      { question: "Bagaimana jika terjadi kerusakan setelah instalasi?", answer: "Kami menyediakan layanan purna jual dan garansi untuk setiap instalasi CCTV VJC." }
    ]
  },
  {
    slug: "tangerang",
    name: "Tangerang",
    province: "Banten",
    region: "Jabodetabek",
    description: "Solusi CCTV untuk rumah dan industri di Tangerang oleh Vens Jaya Computindo.",
    highlights: ["Industri", "Rumah tinggal"],
    bounds: [-6.20, 106.63, -6.14, 106.73],
    kecamatan: ["Tangerang", "Karawaci", "Benda", "Larangan", "Neglasari", "Batuceper", "Pinang", "Cibodas"],
    faqs: [
      { question: "Apakah bisa pasang CCTV dengan sistem nirkabel di Tangerang?", answer: "Ya, kami melayani pemasangan CCTV nirkabel maupun kabel sesuai kebutuhan properti Anda." }
    ]
  },
  {
    slug: "bekasi",
    name: "Bekasi",
    province: "Jawa Barat",
    region: "Jabodetabek",
    description: "Layanan instalasi keamanan profesional di seluruh wilayah Bekasi.",
    highlights: ["Keamanan gudang", "Sistem cctv rumah"],
    bounds: [-6.26, 106.98, -6.17, 107.06],
    kecamatan: ["Bekasi Barat", "Bekasi Timur", "Bekasi Selatan", "Bekasi Utara", "Jatiasih", "Medansatria", "Bantargebang"],
    faqs: [
      { question: "Apakah VJC melayani instalasi untuk ruko di Bekasi?", answer: "Kami sangat berpengalaman dalam pemasangan CCTV untuk ruko di seluruh area Bekasi." }
    ]
  }
];
