/* Links to the start page load it fully on purpose: the calculator script only runs then. */
/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BRAND, OPEN, SITE_URL } from "@/lib/site";
import { LINKS } from "@/lib/orte";
import { HALTEVERBOT, PREISE } from "@/lib/preise";

export const meta = (path: string, title: string, description: string): Metadata => ({
  title: `${title} | ${BRAND}`, description, alternates: { canonical: path },
  openGraph: { type: "website", locale: "de_DE", url: path, siteName: BRAND, title, description },
});

const House = () => (
  <svg className="brand-mark" viewBox="0 0 50 50" aria-hidden="true">
    <path d="M7 23v19h29V24M3 24 21 7l16 15h9m-7-7 7 7-7 7" fill="none" stroke="#0F5C6E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 42V29h9v13" fill="#F5B727" stroke="#122026" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);

const Kopf = () => (
  <header className="site-header shell">
    <a className="brand" href="/" aria-label={`${BRAND}, Startseite`}><House /><span><span className="brand-name">Was soll <span>weg?</span></span><span className="brand-region">Entrümpelung Stuttgart</span></span></a>
    <a className="outline-button" href="/">Richtpreis</a>
  </header>
);
const Fuss = () => (
  <footer className="shell">
    <span>{OPEN ? BRAND : "Entwurf mit Beispielpreisen"}</span>
    <div><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></div>
  </footer>
);

/** Plain page without prices or advertising: imprint and privacy. */
export const Schlicht = ({ title, children }: { title: string; children: ReactNode }) => (
  <><Kopf /><main className="text shell"><h1>{title}</h1>{children}</main><Fuss /></>
);

export type Frage = [string, string];
/** Frame of all text pages: title, content, questions, the way to the calculator. */
export function Seite({ path, title, lead, children, fragen = [], ort }: { path: string; title: string; lead: string; children: ReactNode; fragen?: Frage[]; ort?: string }) {
  const daten = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: BRAND, item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: title, item: `${SITE_URL}${path}` }] },
    ...(ort ? [{ "@context": "https://schema.org", "@type": "Service", name: title, serviceType: "Entrümpelung", description: lead, url: `${SITE_URL}${path}`, areaServed: ort, provider: { "@type": "Organization", name: BRAND, url: `${SITE_URL}/` } }] : []),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(daten).replace(/</g, "\\u003c") }} />
      <Kopf />
      <main className="text shell">
        <h1>{title}</h1>
        <p className="text-lead">{lead}</p>
        <a className="main-button" href="/">Richtpreis berechnen</a>
        <p className="text-small">Ohne Name, Telefonnummer oder E-Mail-Adresse.</p>
        {children}
        {fragen.length > 0 && (
          <section>
            <h2>Häufige Fragen</h2>
            <div className="faq-list">{fragen.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </section>
        )}
      </main>
      <div dangerouslySetInnerHTML={{ __html: LINKS }} />
      <Fuss />
    </>
  );
}

export function Preise() {
  return (
    <>
      <table className="text-table">
        <thead><tr><th scope="col">Was soll weg?</th><th scope="col">Richtpreis</th></tr></thead>
        <tbody>{PREISE.map(([name, price]) => <tr key={name}><td>{name}</td><td>{price}</td></tr>)}</tbody>
      </table>
      <p className="text-small">Normal gefüllt, im Erdgeschoss, mit Umsatzsteuer. Räumen, Entsorgen und besenreine Übergabe sind enthalten. Eine Halteverbotszone kostet {HALTEVERBOT}.{OPEN ? "" : " Das sind Beispielpreise, bis die Seite öffnet."} Den Festpreis bekommen Sie schriftlich nach Fotos, Videoanruf oder Besichtigung.</p>
    </>
  );
}
