import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import { AppProvider } from "@/components/providers/AppProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const bengaliFont = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ParallelLife — One life. Infinite possibilities.",
    template: "%s | ParallelLife",
  },
  description:
    "Explore fictional alternate lives inspired by Bangladeshi culture, childhood nostalgia, education, family, and everyday realities. One life. Infinite possibilities.",
  openGraph: {
    title: "ParallelLife — What if your life had taken a different path?",
    description:
      "Interactive Bangladeshi life simulation, branching multiverse storytelling, and shareable social recaps.",
    type: "website",
    siteName: "ParallelLife",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="midnight"
      className={`${displayFont.variable} ${sansFont.variable} ${bengaliFont.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-violet-500/30">
        <AppProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <MobileBottomNav />
          </div>
        </AppProvider>
        <script defer src="https://stats.zerostudio.tech/tracker.js" data-site="parallellife"></script>
    </body>
    </html>
  );
}
