import { Suspense, type ReactNode } from "react";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import { Footer } from "@/components/customer/Footer";
import { FloatingLeadWidget } from "@/components/customer/FloatingLeadWidget";
import { Navbar } from "@/components/customer/Navbar";
import { PageTracker } from "@/components/customer/PageTracker";
import { getBusinessConfig } from "@/components/customer/site-config";

const vjcDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-vjc-display",
  display: "swap",
});

const vjcSerif = Newsreader({
  subsets: ["latin"],
  variable: "--font-vjc-serif",
  display: "swap",
});

export const dynamic = "force-dynamic";

export default async function CustomerLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const config = await getBusinessConfig();

  return (
    <div
      className={`${vjcDisplay.variable} ${vjcSerif.variable} vjc-mobile-bar-space flex min-h-screen flex-col bg-white text-[#0F172A]`}
    >
      <Suspense fallback={null}>
        <PageTracker />
      </Suspense>

      <Navbar
        businessName={config.businessName}
        phoneDisplay={config.phoneDisplay}
        phoneHref={config.phoneHref}
        whatsappUrl={config.whatsappUrl}
      />

      <main className="flex-1">{children}</main>

      <Footer config={config} />

      <FloatingLeadWidget
        whatsappUrl={config.whatsappUrl}
        whatsappDigits={config.whatsappDigits}
        phoneDisplay={config.phoneDisplay}
        turnstileSiteKey={config.turnstileSiteKey}
      />
    </div>
  );
}
