import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LINKS, ORTE } from "@/lib/orte";
import { BRAND, enabled, OPEN, SITE_URL } from "@/lib/site";
import "@/lib/firma";
import PREISE from "@/content/preise.json";

// The page is one static document: markup in content/home.html, prices in
// content/preise.json, calculator (places, steps) in content/home.js, styles in app/globals.css.
const read = (name: string) =>
  readFileSync(join(process.cwd(), "content", name), "utf8");

export const dynamic = "force-static";

const daten = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: BRAND, url: `${SITE_URL}/`, inLanguage: "de" },
    { "@type": "Service", name: "Entrümpelung in Stuttgart und Umgebung", serviceType: "Entrümpelung", url: `${SITE_URL}/`, areaServed: ORTE.map((o) => o.name), provider: { "@type": "Organization", name: BRAND, url: `${SITE_URL}/` } },
  ],
};

export default function Home() {
  // Where the admin area runs, requests are received and contracts can be withdrawn.
  const live = enabled();
  let page = read("home.html"), script = read("home.js");
  page = page.replace("<!--ORTE-->", LINKS);
  if (live) page = page.replace('<a href="/impressum">', '<a href="/widerruf">Vertrag widerrufen</a><a href="/impressum">');
  if (OPEN) {
    page = page.replace("Entwurf mit Beispielpreisen", BRAND);
    script = script.replace('<p class="draft-note">Entwurf mit Beispielpreisen</p>', "");
  }
  const html = `${page}<script type="application/ld+json">${JSON.stringify(daten).replace(/</g, "\\u003c")}</script><script>window.PREISE=${JSON.stringify(PREISE)};${live ? "window.ANFRAGE=1;" : ""}${script}</script>`;
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
