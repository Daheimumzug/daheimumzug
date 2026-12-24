import { meta, Preise, Seite } from "@/app/seite";
import P from "@/content/preise.json";

const title = "Was kostet eine Entrümpelung?";
const lead = "Das hängt vor allem von der Menge ab. Danach zählen Stockwerk, Laufweg und besondere Dinge wie Küche oder Klavier. Hier stehen unsere Richtpreise und die üblichen Preise in der Region.";
export const metadata = meta("/kosten", title, "Richtpreise für Keller, Wohnung und Haus rund um Stuttgart. Dazu ein Vergleich mit 32 Anbietern und Tipps, wie Sie Geld sparen.");

// Own comparison of public prices, 24.12.2026: median of the lower and upper ends, firms within about 100 km of Stuttgart.
const markt: [string, string, number][] = [["Keller", "285 bis 500 €", 16], ["Wohnung um 40 m²", "625 bis 930 €", 8], ["Wohnung um 60 m²", "1.115 bis 1.610 €", 12], ["Wohnung um 80 m²", "1.355 bis 2.075 €", 10], ["Haus um 130 bis 150 m²", "2.275 bis 4.240 €", 14]];

export default function Page() {
  const prozent = (n: number) => Math.round(Math.abs(n - 1) * 100);
  return (
    <Seite path="/kosten" title={title} lead={lead} fragen={[
      ["Kann der Festpreis höher sein als der Richtpreis?", "Ja, wenn mehr da ist als angegeben. Deshalb klären wir den Festpreis nach Fotos, Videoanruf oder Besichtigung. Erst wenn Sie ihn schriftlich haben, entscheiden Sie."],
      ["Was passiert, wenn beim Räumen etwas dazukommt?", "Dann halten wir an und fragen Sie. Ohne Ihre Zustimmung wird nichts teurer."],
      ["Verrechnen Sie Möbel, die noch etwas wert sind?", "Ja. Was wir übernehmen, ziehen wir ab. Der Betrag steht im Angebot. Viele alte Möbel haben aber kaum noch Wert."],
      ["Wer zahlt, wenn das Geld fehlt?", "In manchen Fällen übernimmt ein Amt die Kosten. Holen Sie vorher einen Kostenvoranschlag, reichen Sie ihn ein und warten Sie die Zusage ab. Beauftragen Sie erst danach."],
    ]}>
      <section><h2>Unsere Richtpreise</h2><Preise /></section>
      <section>
        <h2>Was andere in der Region verlangen</h2>
        <p>Am 24. Dezember 2026 haben wir die öffentlichen Preise von 32 Anbietern verglichen, 21 davon im Umkreis von etwa 100 Kilometern um Stuttgart. Die Tabelle zeigt die Mitte der regionalen Preise.</p>
        <table className="text-table">
          <thead><tr><th scope="col">Was</th><th scope="col">Üblich</th></tr></thead>
          <tbody>{markt.map(([was, preis, n]) => <tr key={was}><td>{was}<small>{n} Anbieter</small></td><td>{preis}</td></tr>)}</tbody>
        </table>
        <p className="text-small">Median der unteren und oberen Preise. Die Anbieter rechnen unterschiedlich, zum Beispiel bei Keller, Küche und Anfahrt. Vergleichen Sie deshalb immer, was enthalten ist.</p>
      </section>
      <section>
        <h2>Was den Preis verändert</h2>
        <ul>
          <li><strong>Menge:</strong> Wenig Inhalt kostet etwa {prozent(P.fl[0])} Prozent weniger, sehr volle Räume kosten etwa {prozent(P.fl[2])} Prozent mehr.</li>
          <li><strong>Stockwerk:</strong> Ohne Aufzug dauert das Tragen länger. Der Rechner zeigt den Unterschied sofort.</li>
          <li><strong>Laufweg:</strong> Kann der Transporter vor der Tür stehen? Sonst hilft eine Halteverbotszone.</li>
          <li><strong>Besondere Dinge:</strong> Einbauküche, Klavier, Tresor und Sondermüll rechnen wir einzeln.</li>
        </ul>
      </section>
      <section>
        <h2>So sparen Sie Geld</h2>
        <ul>
          <li>Verkaufen oder verschenken Sie gute Stücke, bevor wir kommen.</li>
          <li>Nutzen Sie den kostenlosen Sperrmüll, wenn es ihn bei Ihnen gibt und die Zeit reicht.</li>
          <li>Machen Sie Fotos von jedem Raum, auch vom Keller und Dachboden. So passt das Angebot.</li>
          <li>Achten Sie bei jedem Angebot darauf, ob Entsorgung, Anfahrt und Umsatzsteuer enthalten sind.</li>
        </ul>
      </section>
    </Seite>
  );
}
