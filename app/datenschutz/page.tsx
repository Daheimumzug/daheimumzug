import type { Metadata } from "next";
import { Schlicht } from "@/app/seite";
import { FIRMA as F, FIRMA_DA } from "@/lib/firma";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = { title: `Datenschutz | ${BRAND}`, alternates: { canonical: "/datenschutz" }, robots: { index: false } };

export default function Page() {
  return (
    <Schlicht title="Datenschutz">
      {!FIRMA_DA && <p><strong>Entwurf.</strong> Die Angaben zum Unternehmen und zum Server folgen, bevor wir öffnen.</p>}
      <p>Wir verwenden Ihre Daten nur, um diese Seite zu zeigen, Ihre Anfrage zu beantworten und Ihren Auftrag zu erledigen. Es gibt keine Werbung, keine Besucherstatistik und keine Dienste anderer Firmen auf dieser Seite.</p>
      <section><h2>Wer verantwortlich ist</h2><p>{FIRMA_DA ? <>{F.name}, {F.strasse}, {F.ort}<br />Telefon: {F.telefon}<br />E-Mail: {F.email}</> : "Die Angaben folgen."}</p></section>
      <section><h2>Wenn Sie die Seite besuchen</h2>
        <p>Der Server verarbeitet Ihre IP-Adresse, die Uhrzeit, die aufgerufene Seite und Angaben zu Ihrem Browser. Ohne diese Daten kann die Seite nicht angezeigt werden. Sie helfen uns auch, Angriffe abzuwehren. Grundlage ist unser berechtigtes Interesse an einer sicheren Seite (Art. 6 Abs. 1 Buchst. f DSGVO).</p>
        <p>Der Server steht bei: {F.hoster ? `${F.hoster}, ${F.hosterAdresse}` : "Angabe folgt"}. Der Anbieter verarbeitet die Daten in unserem Auftrag.</p></section>
      <section><h2>Der Preisrechner</h2>
        <p>Ihre Angaben im Rechner bleiben in Ihrem Browser, bis Sie eine Anfrage abschicken. Damit beim Zurückgehen nichts verloren geht, speichert der Browser den Zwischenstand. Er wird gelöscht, wenn Sie den Tab schließen. Das ist für den Rechner nötig (§ 25 Abs. 2 Nr. 2 TDDDG).</p></section>
      <section><h2>Wenn Sie anfragen</h2>
        <p>Wir speichern Ihren Namen, Ihre Telefonnummer oder E-Mail-Adresse, Ihre Angaben aus dem Rechner und die Fotos, die Sie mitschicken. Ortsangaben in den Fotos entfernt der Browser vor dem Senden. Wir brauchen die Daten für Ihr Angebot (Art. 6 Abs. 1 Buchst. b DSGVO).</p>
        <p>Machen wir Ihnen kein Angebot, löschen wir die Anfrage spätestens nach sechs Monaten.</p></section>
      <section><h2>Angebot, Auftrag und Rechnung</h2>
        <p>Für Ihr Angebot bekommen Sie einen persönlichen Link. Geben Sie ihn nur weiter, wenn andere das Angebot sehen sollen. Stimmen Sie zu, speichern wir Ihren Namen und den Zeitpunkt.</p>
        <p>Rechnungen müssen wir acht Jahre aufbewahren, Geschäftsbriefe wie angenommene Angebote sechs Jahre (§ 147 AO, § 257 HGB). Grundlage ist Art. 6 Abs. 1 Buchst. b und c DSGVO.</p>
        <p>Mitarbeitende und beauftragte Betriebe bekommen nur, was sie für die Räumung brauchen, zum Beispiel Adresse, Termin und Fotos. Rechnungsdaten bekommt auch unser Steuerbüro.</p></section>
      <section><h2>Was wir beim Räumen finden</h2>
        <p>Dokumente und Datenträger legen wir ungelesen beiseite und geben sie Ihnen zurück. Fotos von der Räumung machen wir nur für Angebot, Protokoll und Rechnung.</p></section>
      <section><h2>Ihre Rechte</h2>
        <p>Sie können Auskunft, Berichtigung, Löschung, Einschränkung und die Herausgabe Ihrer Daten verlangen. Gegen eine Verarbeitung aus berechtigtem Interesse können Sie Widerspruch einlegen. Eine Nachricht an uns genügt.</p>
        <p>Sie können sich auch beschweren, zum Beispiel beim <a href="https://www.baden-wuerttemberg.datenschutz.de" rel="noopener">Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg</a>.</p></section>
    </Schlicht>
  );
}
