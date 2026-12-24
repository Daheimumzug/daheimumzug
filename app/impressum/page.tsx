import type { Metadata } from "next";
import { Schlicht } from "@/app/seite";
import { FIRMA as F, FIRMA_DA } from "@/lib/firma";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Impressum | ${BRAND}`, alternates: { canonical: "/impressum" }, robots: { index: false } };

export default function Page() {
  return (
    <Schlicht title="Impressum">
      {!FIRMA_DA ? <p>Diese Seite ist noch ein Entwurf. Die Angaben zum Unternehmen folgen, bevor wir öffnen.</p> : (
        <>
          <section><h2>Angaben nach § 5 DDG</h2><p>{F.name}<br />{BRAND}<br />{F.strasse}<br />{F.ort}</p></section>
          <section><h2>Kontakt</h2><p>Telefon: <a href={`tel:${F.telefon.replace(/[^\d+]/g, "")}`}>{F.telefon}</a><br />E-Mail: <a href={`mailto:${F.email}`}>{F.email}</a></p></section>
          {F.ustId && <section><h2>Umsatzsteuer</h2><p>Umsatzsteuer-Identifikationsnummer: {F.ustId}</p></section>}
          <section><h2>Verantwortlich für die Ratgeber</h2><p>{F.name}, Anschrift wie oben</p></section>
          <section><h2>Streitbeilegung</h2><p>Wir nehmen nicht an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teil und sind dazu nicht verpflichtet.</p></section>
        </>
      )}
      <section><h2>Quellen</h2><p>Ortsdaten: <a href="https://www.geonames.org" rel="noopener">GeoNames</a>, Lizenz <a href="https://creativecommons.org/licenses/by/4.0/deed.de" rel="noopener">CC BY 4.0</a>, für den Rechner angepasst.</p></section>
    </Schlicht>
  );
}
