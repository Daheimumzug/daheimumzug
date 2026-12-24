import { meta, Preise, Seite } from "@/app/seite";

const title = "Haushaltsauflösung nach einem Todesfall";
export const metadata = meta("/haushaltsaufloesung", title, "Was zuerst kommt, welche Fristen zählen und was Sie aufheben sollten. Mit Checkliste für Erben in Stuttgart und Umgebung.");

export default function Page() {
  return (
    <Seite path="/haushaltsaufloesung" title={title} lead="Sie müssen nicht sofort alles räumen. Klären Sie zuerst das Erbe und die Wohnung, sichern Sie Papiere und Erinnerungen, und räumen Sie dann." fragen={[
      ["Muss ich beim Räumen dabei sein?", "Nein. Wir klären vorher schriftlich, was bleibt und was weg soll. Finden wir Geld, Schmuck oder wichtige Papiere, legen wir sie beiseite und geben sie Ihnen mit einer Liste."],
      ["Wir sind mehrere Erben. Wer beauftragt Sie?", "Am besten alle gemeinsam und schriftlich. Über Dinge aus dem Nachlass können Miterben nur gemeinsam verfügen (§ 2040 BGB)."],
      ["Wie schnell geht das?", "Das hängt von Menge und Termin ab. Nennen Sie uns das Datum der Übergabe, dann planen wir von dort zurück."],
      ["Kann ich die Kosten von der Steuer absetzen?", "Das hängt vom Einzelfall ab, zum Beispiel davon, wer in der Wohnung gewohnt hat. Heben Sie die Rechnung auf und fragen Sie Ihr Steuerbüro."],
    ]}>
      <section>
        <h2>Die richtige Reihenfolge</h2>
        <ol>
          <li><strong>Erbe klären.</strong> Wer ein Erbe ausschlagen will, hat dafür in der Regel sechs Wochen Zeit (§ 1944 BGB). Räumen oder verkaufen Sie vorher nichts. Das kann so gewertet werden, als hätten Sie das Erbe angenommen.</li>
          <li><strong>Mietvertrag prüfen.</strong> Wer mit in der Wohnung gelebt hat oder Mitmieter war, kann den Vertrag oft übernehmen (§§ 563, 563a BGB). Sonst läuft er mit den Erben weiter. Sie können innerhalb eines Monats, nachdem sie davon wissen, außerordentlich kündigen (§ 564 BGB). Rechnen Sie dann mit rund drei Monaten.</li>
          <li><strong>Papiere und Erinnerungen sichern.</strong> Dafür gibt es unten eine Liste.</li>
          <li><strong>Verteilen.</strong> Was möchte die Familie behalten, was wird verkauft oder verschenkt?</li>
          <li><strong>Räumen lassen.</strong> Der Rest kommt weg, die Wohnung wird besenrein übergeben.</li>
        </ol>
        <p className="text-small">Das ist eine Orientierung und keine Rechtsberatung. Bei Schulden, Streit oder Zweifeln fragen Sie das Nachlassgericht, eine Notarin oder einen Anwalt.</p>
      </section>
      <section>
        <h2>Was Sie vorher heraussuchen sollten</h2>
        <ul>
          <li>Testament und Erbvertrag. Ein gefundenes Testament müssen Sie beim Nachlassgericht abgeben (§ 2259 BGB).</li>
          <li>Ausweise, Geburts- und Heiratsurkunden</li>
          <li>Unterlagen zu Bank, Versicherung, Rente und Steuer</li>
          <li>Mietvertrag, Grundbuchauszug und alle Schlüssel</li>
          <li>Verträge für Strom, Telefon und Abos</li>
          <li>Handy, Computer und notierte Zugangsdaten</li>
          <li>Fotos, Briefe, Schmuck und Bargeld. Schauen Sie auch in Bücher, Jacken und Dosen.</li>
        </ul>
      </section>
      <section>
        <h2>Wenn Sie weit weg wohnen</h2>
        <p>Schicken Sie uns Fotos oder zeigen Sie uns die Räume per Videoanruf. Den Festpreis bekommen Sie schriftlich. Nach dem Räumen erhalten Sie Fotos und ein Protokoll. Mit Ihrer Vollmacht geben wir die Schlüssel beim Vermieter ab.</p>
      </section>
      <section><h2>Was das ungefähr kostet</h2><Preise /></section>
    </Seite>
  );
}
