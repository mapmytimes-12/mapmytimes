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
  title: {
    default: "MapMyTimes | India's Voice, Your Story",
    template: "%s | MapMyTimes",
  },
  description: "India's trusted bilingual news platform covering politics, business, sports, and local stories from Tier 2 India.",
  keywords: ["India news", "Hindi news", "MapMyTimes", "Chhindwara news", "MP news"],
  manifest: '/manifest.json',
  icons: {
    apple: '/apple-icon.png',
  },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'MapMyTimes' },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://mapmytimes.com",
    siteName: "MapMyTimes",
    title: "MapMyTimes | Journalism of Integrity",
    description: "India's Voice, Your Story. Latest news, analysis, and fact-checks from across India.",
    images: [{
      url: "/og-image.png",
      width: 1200,
      height: 630,
      alt: "MapMyTimes"
    }]
  },
  twitter: {
    card: "summary_large_image",
    title: "MapMyTimes | Journalism of Integrity",
    description: "India's Voice, Your Story. Latest news, analysis, and fact-checks from across India.",
    images: ["/og-image.png"],
    creator: "@mapmytimes"
  }
};

export const viewport = {
  themeColor: "#D9231B",
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider } from 'next-themes'
import { Suspense } from 'react'
import { AuthProvider } from "@/components/auth/AuthProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${dmSans.variable} ${notoDeva.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AuthProvider>
            <ToastProvider>
              <Suspense fallback={null}>
                <ProgressBar />
              </Suspense>
              <Suspense fallback={null}>
                <script
                  dangerouslySetInnerHTML={{
                    __html: `
                      if ('serviceWorker' in navigator) {
                        window.addEventListener('load', function() {
                          navigator.serviceWorker.register('/sw.js').then(
                            function(registration) {
                              console.log('ServiceWorker registration successful with scope: ', registration.scope);
                            },
                            function(err) {
                              console.log('ServiceWorker registration failed: ', err);
                            }
                          );
                        });
                      }
                    `,
                  }}
                />
              </Suspense>
              <BreakingTicker />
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
