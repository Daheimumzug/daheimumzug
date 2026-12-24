import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND, OPEN, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

const title = `Entrümpelung in Stuttgart und Umgebung | ${BRAND}`;
const description =
  "Keller, Wohnung, Haus oder Firma räumen lassen in Stuttgart und Umgebung. Richtpreis in wenigen Schritten sehen, ganz ohne Kontaktdaten.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // Draft with example prices: out of search engines until the site is built with OFFEN=1.
  robots: { index: OPEN, follow: OPEN },
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "de_DE", url: "/", siteName: BRAND, title, description },
};

export const viewport: Viewport = { themeColor: "#F8F7F4", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${inter.variable} ${jakarta.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
