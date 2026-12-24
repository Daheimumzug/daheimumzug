import { meta, Preise, Seite } from "@/app/seite";

const title = "Entrümpelung für Vermieter";
export const metadata = meta("/vermieter", title, "Mieter weg, Wohnung noch voll? Was Sie vorher klären müssen und wie die Räumung in Stuttgart und Umgebung abläuft.");

export default function Page() {
  return (
    <Seite path="/vermieter" title={title} lead="Der Mieter ist weg, aber die Wohnung ist noch voll. Klären Sie zuerst, ob Sie räumen dürfen. Danach machen wir die Wohnung leer und bereit für die nächsten Mieter." fragen={[
      ["Kann ich die Kosten vom Mieter verlangen?", "Oft kommt das infrage, wenn der Mieter seine Sachen zurückgelassen hat. Es hängt aber vom Einzelfall ab. Heben Sie Fotos, Fristsetzung, Angebot und Rechnung auf und lassen Sie sich beraten."],
      ["Räumen Sie auch nur den Keller oder eine Garage?", "Ja. Auch einzelne Kellerabteile, Garagen und gemeinsame Flächen. Bei fremden Sachen brauchen wir vorher Ihre schriftliche Bestätigung, dass sie weg dürfen."],
      ["Bekomme ich eine Rechnung mit Umsatzsteuer?", "Auf der Rechnung steht, ob und wie viel Umsatzsteuer enthalten ist. Für Unternehmen nennen wir die Preise netto."],
      ["Was machen Sie nach dem Räumen?", "Auf Wunsch entfernen wir Teppichboden, schließen Dübellöcher, streichen Wände weiß und reinigen gründlich."],
    ]}>
      <section>
        <h2>Zuerst klären: Dürfen Sie räumen?</h2>
        <p>Auch wenn der Mieter nicht zahlt oder nicht erreichbar ist, dürfen Sie eine Wohnung nicht einfach selbst räumen. Wer dem Mieter den Besitz ohne dessen Willen nimmt, handelt in der Regel widerrechtlich (§ 858 BGB) und muss vielleicht Schadenersatz zahlen.</p>
        <ul>
          <li><strong>Der Mieter hat die Wohnung zurückgegeben:</strong> Am besten steht im Übergabeprotokoll, dass zurückgelassene Sachen weg dürfen.</li>
          <li><strong>Der Mieter ist verschwunden:</strong> Lassen Sie sich beraten, bevor Sie etwas anfassen. Meist braucht es eine Kündigung und ein Räumungsurteil.</li>
          <li><strong>Es gibt ein Räumungsurteil:</strong> Die Gerichtsvollzieherin oder der Gerichtsvollzieher setzt es durch. Klären Sie dort, wer räumt und was aufbewahrt werden muss.</li>
          <li><strong>Der Mieter ist gestorben:</strong> Die Sachen gehören den Erben. Sprechen Sie mit ihnen. Sind keine bekannt, hilft das Nachlassgericht weiter.</li>
        </ul>
        <p className="text-small">Das ist eine Orientierung und keine Rechtsberatung.</p>
      </section>
      <section>
        <h2>So läuft es mit uns</h2>
        <ol>
          <li>Sie schicken Fotos oder zeigen uns die Räume.</li>
          <li>Sie bekommen einen Festpreis und bestätigen, dass Sie räumen lassen dürfen.</li>
          <li>Wir räumen, entsorgen und übergeben besenrein.</li>
          <li>Sie bekommen Fotos vorher und nachher, Zählerstände und ein Protokoll. So haben Sie einen Nachweis für Ihre Unterlagen.</li>
        </ol>
      </section>
      <section><h2>Was das ungefähr kostet</h2><Preise /></section>
    </Seite>
  );
}
