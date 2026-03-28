import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import BreakingTicker from "@/components/layout/BreakingTicker";
import TopBar from "@/components/layout/TopBar";
import Navbar from "@/components/layout/Navbar";
import BreakingNewsPopup from "@/components/ui/BreakingNewsPopup";
import SecondaryNav from "@/components/layout/SecondaryNav";
import Footer from "@/components/layout/Footer";
import ProgressBar from "@/components/layout/ProgressBar";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import BreakingNewsAlert from '@/components/ui/BreakingNewsAlert'

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-playfair",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-dm",
});

const notoDeva = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "700"],
  variable: "--font-deva",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://mapmytimes.com'),
  title: {
    default: "MapMyTimes | India's Voice, Your Story",
    template: "%s | MapMyTimes",
  },
  description: "India's trusted bilingual digital news platform covering politics, business, sports and local stories.",
  keywords: ["India news", "Hindi news", "MapMyTimes", "Chhindwara news", "MP news", "breaking news"],
  manifest: "/manifest.json",
  icons: {
    apple: '/apple-icon.png',
  },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'MapMyTimes' },
  openGraph: {
    url: 'https://mapmytimes.com',
    type: "website",
    locale: "en_IN",
    siteName: "MapMyTimes",
    title: "MapMyTimes | India's Voice, Your Story",
    description: "India's trusted bilingual digital news platform covering politics, business, sports and local stories.",
    images: [{
      url: "/og-image.png",
      width: 1200,
      height: 630,
      alt: "MapMyTimes"
    }]
  },
  twitter: {
    card: "summary_large_image",
    site: "@mapmytimes",
    creator: "@mapmytimes",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: 'https://mapmytimes.com',
    types: {
      "application/rss+xml": "/api/rss",
    },
  },
};

export const viewport = {
  themeColor: "#D9231B",
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Suspense } from 'react'
import type { ReactNode } from "react";
import { AuthProvider as RawAuthProvider } from "@/lib/auth/useAuth";

const AuthProvider = RawAuthProvider as unknown as (props: { children: ReactNode }) => ReactNode;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${dmSans.variable} ${notoDeva.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <AuthProvider>
            <ToastProvider>
              <Suspense fallback={null}>
                <ProgressBar />
              </Suspense>
              <ServiceWorkerRegister />
              <BreakingTicker />
              <BreakingNewsAlert />
              <TopBar />
              <Navbar />
              <BreakingNewsPopup />
              <SecondaryNav />
              <div className="min-h-screen">
                {children}
              </div>
              <Footer />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
