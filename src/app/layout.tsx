import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { LenisProvider } from "@/components/LenisProvider";
import { SITE_URL } from "@/lib/site-config";
import "./globals.css";

const fraunces = localFont({
  src: "../fonts/Fraunces-Variable.woff2",
  variable: "--font-fraunces",
  display: "swap",
  weight: "400 500",
});

const inter = localFont({
  src: "../fonts/Inter-Variable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "400 500",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Cooking with Yuri", template: "%s — Cooking with Yuri" },
  description: "Every recipe is a place.",
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Cooking with Yuri",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-flour text-ink font-body antialiased">
        <LenisProvider>
          <Nav />
          <div className="flex-1">{children}</div>
          <Footer />
        </LenisProvider>
        <Analytics />
      </body>
    </html>
  );
}
