import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://vensjayacomputindo.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vens Jaya Computindo (VJC) | Jasa Pasang CCTV & Sistem Keamanan",
    template: "%s | Vens Jaya Computindo",
  },
  description:
    "Vens Jaya Computindo (VJC) menyediakan jasa pasang CCTV, IP camera, access control, dan sistem keamanan profesional untuk rumah, kantor, toko, dan gudang. Hubungi +62 851 7303 8819.",
  icons: {
    icon: "/logo-vjc.png",
    shortcut: "/logo-vjc.png",
    apple: "/logo-vjc.png",
  },
  openGraph: {
    title: "Vens Jaya Computindo (VJC) | Jasa Pasang CCTV & Sistem Keamanan",
    description:
      "Solusi pemasangan CCTV dan sistem keamanan profesional oleh Vens Jaya Computindo. Konsultasi gratis via WhatsApp +62 851 7303 8819.",
    url: siteUrl,
    siteName: "Vens Jaya Computindo",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/logo-vjc.png",
        width: 512,
        height: 512,
        alt: "Logo Vens Jaya Computindo (VJC)",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Vens Jaya Computindo (VJC) | Jasa Pasang CCTV & Sistem Keamanan",
    description:
      "Jasa pasang CCTV dan sistem keamanan terpercaya. Hubungi +62 851 7303 8819.",
    images: ["/logo-vjc.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="font-sans antialiased bg-white text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
