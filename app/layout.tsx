import "./globals.css";
import type { ReactNode } from "react";
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};
import { Oswald } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LanguageProvider from "@/lib/i18n/LanguageProvider";
import { SelectScrollFix } from "@/components/ui/select-scroll-fix";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["300","400","500","600"],   // light, regular, medium, semibold
  variable: "--font-oswald",
  display: "swap",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body
        className={`${oswald.variable} min-h-screen flex flex-col bg-white antialiased`}
      >
        <LanguageProvider>
          <SelectScrollFix />
          {/* Header + page fill at least the screen, so the footer starts below the fold */}
          <div className="flex min-h-dvh flex-col">
            <Header />
            <main className="flex-1 flex flex-col">{children}</main>
          </div>
          <Footer />
        </LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
