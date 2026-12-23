import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

const title = "Entrümpelung in Stuttgart und Umgebung | DaheimUmzug";
const description =
  "Keller, Wohnung, Haus oder Firma räumen lassen in Stuttgart und Umgebung. Richtpreis in wenigen Schritten sehen, ganz ohne Kontaktdaten.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.daheimumzug.de"),
  title,
  description,
  // Draft with example prices: keep it out of search engines until launch.
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "de_DE", url: "/", siteName: "DaheimUmzug", title, description },
};

export const viewport: Viewport = { themeColor: "#F8F7F4", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${inter.variable} ${jakarta.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
