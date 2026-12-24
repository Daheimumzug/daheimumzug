/** Towns with a page of their own. Each needs facts that are only true there, checked at the public waste office. */
export type Ort = {
  slug: string; name: string; gebiet: string; nahe: string[];
  /** What the public bulky waste collection does, and where it stops. */
  sperrmuell: string[]; grenze: string; tipp: string;
  amt: string; quellen: [string, string][];
};
/** Day on which the public pages below were last read. */
export const STAND = "24. Dezember 2026";

export const ORTE: Ort[] = [
  {
    slug: "stuttgart", name: "Stuttgart", gebiet: "Stadtgebiet Stuttgart",
    nahe: ["Bad Cannstatt", "Degerloch", "Feuerbach", "Vaihingen", "Zuffenhausen", "Fellbach", "Leinfelden-Echterdingen"],
    sperrmuell: ["Zweimal im Jahr kostenlos, jeweils bis 3 m³: Abholung oder Abgabe auf dem Wertstoffhof.", "Die Abholung kommt nach etwa drei bis sechs Wochen.", "Express gegen Gebühr ab dem zweiten Arbeitstag, zuletzt 83 € für bis zu 3 m³."],
    grenze: "Der Sperrabfall muss am Abfuhrtag bis 6:45 Uhr am Straßenrand stehen. Tragen und Zerlegen bleibt bei Ihnen.",
    tipp: "Sie können jemanden mit Vollmacht und einer Ausweiskopie zum Wertstoffhof schicken. Das gilt auch für ein Unternehmen.",
    amt: "Abfallwirtschaft Stuttgart (AWS)",
    quellen: [["Sperrabfall, Stadt Stuttgart", "https://www.stuttgart.de/sperrmuell"], ["Wertstoffhöfe Stuttgart", "https://www.stuttgart.de/wertstoffhoefe"]],
  },
  {
    slug: "ludwigsburg", name: "Ludwigsburg", gebiet: "Landkreis Ludwigsburg",
    nahe: ["Kornwestheim", "Bietigheim-Bissingen", "Remseck", "Asperg", "Ditzingen", "Marbach"],
    sperrmuell: ["Einmal im Jahr holt die AVL Restsperrmüll gebührenfrei ab.", "Mit der Wertstoffhof-Karte können Sie Restsperrmüll gebührenfrei selbst abgeben.", "Ohne Karte kostet die Anlieferung 2027 42,72 € je m³ oder 244,05 € je Tonne."],
    grenze: "Holzmöbel, Altmetall und Restsperrmüll werden getrennt gesammelt. Das Sortieren übernehmen Sie selbst.",
    tipp: "Für die gebührenfreie Abgabe brauchen Sie die Wertstoffhof-Karte des Haushalts. Suchen Sie sie, bevor die Wohnung leer ist.",
    amt: "Abfallverwertungsgesellschaft des Landkreises Ludwigsburg (AVL)",
    quellen: [["Restsperrmüll, AVL Ludwigsburg", "https://www.avl-ludwigsburg.de/privatkunden/wertstoffe-und-abfaelle/restsperrmuell/"]],
  },
  {
    slug: "esslingen", name: "Esslingen", gebiet: "Landkreis Esslingen",
    nahe: ["Plochingen", "Ostfildern", "Wernau", "Nürtingen", "Kirchheim unter Teck", "Filderstadt"],
    sperrmuell: ["Zweimal im Jahr kostenfrei, die Abholung kommt innerhalb von zwei Wochen.", "Express innerhalb von drei Werktagen für 30 €.", "Selbst anliefern können Sie bis 5 m³ an den drei Entsorgungsstationen."],
    grenze: "Fest verlegte und zugeschnittene Teppiche, Türen und Renovierungsabfälle zählen nicht als Sperrmüll.",
    tipp: "Mieter ohne Gebührenbescheid melden den Sperrmüll über den Gastzugang an.",
    amt: "Abfallwirtschaftsbetrieb Esslingen (AWB)",
    quellen: [["Sperrmüll, AWB Esslingen", "https://www.awb-es.de/entsorgung/abfallarten/sperrmuell-208.html"], ["Abholung, AWB Esslingen", "https://www.awb-es.de/abfuhr/abholungen/"]],
  },
  {
    slug: "boeblingen", name: "Böblingen und Sindelfingen", gebiet: "Landkreis Böblingen",
    nahe: ["Leonberg", "Herrenberg", "Holzgerlingen", "Renningen", "Weil der Stadt", "Magstadt"],
    sperrmuell: ["Die Abgabe auf allen Wertstoffhöfen ist für Privathaushalte kostenlos.", "Eine Abholung kostet 70 € für bis zu 3 m³, jede weiteren angefangenen 3 m³ kosten 60 €.", "Die Abholung kommt innerhalb von etwa drei Wochen."],
    grenze: "Einzelne Teile dürfen höchstens 60 kg wiegen und nicht größer als 2,00 × 1,20 × 0,80 Meter sein.",
    tipp: "Haben Sie ein Auto mit Anhänger und Zeit? Dann ist der Wertstoffhof für kleine Mengen der günstigste Weg.",
    amt: "Abfallwirtschaft Landkreis Böblingen",
    quellen: [["Sperrmüll und Schrott, Abfallwirtschaft Böblingen", "https://www.awb-bb.de/start/entsorgen/sperrmuellundschrott.html"]],
  },
  {
    slug: "waiblingen", name: "Waiblingen", gebiet: "Rems-Murr-Kreis",
    nahe: ["Fellbach", "Winnenden", "Schorndorf", "Backnang", "Weinstadt", "Kernen im Remstal"],
    sperrmuell: ["Eine Abholung kostet 25 € und nimmt bis zu 2 m³ mit.", "Sie können zwei reguläre Abholungen im Jahr beantragen, auch beide zusammen für bis zu 4 m³.", "Express innerhalb von vier Arbeitstagen für 50 €."],
    grenze: "Regulär sind vier Wochen vorgesehen. Derzeit meldet der Betrieb Verzögerungen.",
    tipp: "Die Abfallwirtschaft Rems-Murr rechnet bei einem Sofa mit drei Sitzen mit etwa 1 m³. So schätzen Sie, ob 2 m³ reichen.",
    amt: "Abfallwirtschaft Rems-Murr (AWRM)",
    quellen: [["Sonderabholungen, AWRM", "https://awrm.de/muell-entsorgen/sonderabholungen"]],
  },
  {
    slug: "goeppingen", name: "Göppingen", gebiet: "Landkreis Göppingen",
    nahe: ["Eislingen", "Geislingen an der Steige", "Ebersbach", "Uhingen", "Süßen", "Donzdorf"],
    sperrmuell: ["Einmal im Jahr holt der Landkreis bis zu 4 m³ ab, in der Regel innerhalb von vier Wochen.", "Der Eilservice kostet 50 € und kommt innerhalb von drei Werktagen nach der Terminabfrage.", "Wertstoffzentren nehmen bis 4 m³ gegen Gebühr oder mit dem Sperrmüllschein an."],
    grenze: "Holzmöbel und Polstermöbel müssen getrennt am Straßenrand stehen, nicht auf dem Grundstück.",
    tipp: "Der Sperrmüllschein kommt mit der jährlichen Gebührenrechnung. Suchen Sie ihn in den Unterlagen, bevor Sie etwas bezahlen.",
    amt: "Abfallwirtschaftsbetrieb Landkreis Göppingen (AWB)",
    quellen: [["Sperrmüll, AWB Göppingen", "https://www.awb-gp.de/20546455"]],
  },
  {
    slug: "heilbronn", name: "Heilbronn", gebiet: "Stadt Heilbronn",
    nahe: ["Neckarsulm", "Lauffen am Neckar", "Weinsberg", "Leingarten", "Flein", "Talheim"],
    sperrmuell: ["Einmal im Jahr bis zu 3 m³ kostenfrei, als Abholung oder als Abgabe auf dem Recyclinghof Plus.", "Jede weitere Abholung bis 3 m³ kostet pauschal 60 €.", "Ohne Abrufkarte kostet die Abgabe bis 0,5 m³ 15 €, darüber 30 € je m³."],
    grenze: "Abfälle aus kompletten Haushaltsauflösungen sind in Heilbronn ausdrücklich kein Sperrmüll.",
    tipp: "Für ein paar Möbel reicht die Abrufkarte. Für eine ganze Wohnung brauchen Sie einen anderen Weg.",
    amt: "Entsorgungsbetriebe der Stadt Heilbronn",
    quellen: [["Sperrmüll auf Abruf, Stadt Heilbronn", "https://abfallwirtschaft.heilbronn.de/abfallentsorgung/abfallabfuhr/sperrmuell"]],
  },
  {
    slug: "reutlingen", name: "Reutlingen", gebiet: "Stadt Reutlingen",
    nahe: ["Pfullingen", "Metzingen", "Eningen unter Achalm", "Pliezhausen", "Wannweil", "Bad Urach"],
    sperrmuell: ["Einmal im Jahr bis zu 5 m³ kostenlos, jeder weitere angefangene Kubikmeter kostet 25 €.", "Weitere Abholungen kosten 47 € Anfahrt und 25 € je angefangenem Kubikmeter.", "Die Abholung kommt in der Regel nach vier bis sechs Wochen."],
    grenze: "Von November bis Februar kann es zehn bis zwölf Wochen dauern. Entrümpelungen und Haushaltsauflösungen übernimmt die Stadt nicht.",
    tipp: "Läuft im Winter eine Kündigungsfrist? Dann beantragen Sie den Sperrmüll als Erstes.",
    amt: "Technische Betriebsdienste Reutlingen (TBR)",
    quellen: [["Sperrmüllabfuhr, TBR Reutlingen", "https://www.tbr-reutlingen.de/de/Abfallwirtschaft/Sperrmuell"]],
  },
  {
    slug: "tuebingen", name: "Tübingen", gebiet: "Landkreis Tübingen",
    nahe: ["Rottenburg am Neckar", "Mössingen", "Ammerbuch", "Kusterdingen", "Dußlingen", "Gomaringen"],
    sperrmuell: ["Zweimal im Jahr auf Anforderung, je Abfuhr bis zu 2 m³. Das ist in der Jahresgebühr enthalten.", "Eine Express-Abfuhr mit 2 m³ kostet 60 €.", "Mit der Wertmarke können Sie auch selbst in Dußlingen anliefern."],
    grenze: "Holzmöbel, Metall und Elektrogeräte zählen nicht zum Sperrmüll. Dafür gibt es eigene Abholungen.",
    tipp: "Für die Anmeldung brauchen Sie den Berechtigungscode oder die Wertmarken des Haushalts.",
    amt: "Abfallwirtschaftsbetrieb Landkreis Tübingen",
    quellen: [["Sperrmüll, Landkreis Tübingen", "https://www.abfall-kreis-tuebingen.de/abfall-datenbank/sperrmuell/"], ["Gebühren 2026, Landkreis Tübingen", "https://www.abfall-kreis-tuebingen.de/gebuehren-anmeldung/privathaushalte/gebuehrenuebersicht/"]],
  },
  {
    slug: "pforzheim", name: "Pforzheim", gebiet: "Stadt Pforzheim",
    nahe: ["Mühlacker", "Niefern-Öschelbronn", "Birkenfeld", "Neuenbürg", "Ispringen", "Remchingen"],
    sperrmuell: ["Einmal im Jahr holt die Stadt bis zu 3 m³ kostenlos am Straßenrand ab.", "Jede weitere Abholung bis 3 m³ kostet 94 €.", "In der Regel warten Sie sechs Wochen auf den Termin."],
    grenze: "Abfälle aus Haushaltsauflösungen und Renovierungen zählen in Pforzheim nicht als Sperrmüll. Die Stadt verweist dafür an private Unternehmen.",
    tipp: "Mit einem Berechtigungsschein können Sie einmal im Jahr bis zu 3 m³ kostenlos auf den Wertstoffhof bringen. Ohne Schein kostet es 14 € je m³.",
    amt: "Abfallwirtschaft Pforzheim",
    quellen: [["Sperrmüll, Abfallwirtschaft Pforzheim", "https://www.abfallwirtschaft-pforzheim.de/sperrmuell-1"]],
  },
  {
    slug: "karlsruhe", name: "Karlsruhe", gebiet: "Stadt Karlsruhe",
    nahe: ["Ettlingen", "Pfinztal", "Rheinstetten", "Stutensee", "Bruchsal"],
    sperrmuell: ["Zweimal im Jahr kostenlos auf Abruf, jeweils bis 4 m³.", "Ab dem 1. Januar 2027 gibt es keinen festen Straßensperrmüll mehr. Dann brauchen Sie immer einen Termin.", "Der neue Express-Service kostet Geld und kommt innerhalb von fünf Werktagen. Anmelden können Sie sich ab dem 4. Januar 2027."],
    grenze: "Türen, Waschbecken, Bauabfälle und Elektrogeräte sind kein Sperrmüll. Was nicht mitgenommen wird, müssen Sie spätestens am nächsten Tag wegräumen.",
    tipp: "Stellen Sie Holz getrennt vom übrigen Sperrmüll an den Gehweg. Es wird extra abgeholt.",
    amt: "Team Sauberes Karlsruhe",
    quellen: [["Sperrmüll, Team Sauberes Karlsruhe", "https://tsk.karlsruhe.de/abfall-entsorgen/abfallarten/sperrmuell"]],
  },
  {
    slug: "schwaebisch-hall", name: "Schwäbisch Hall", gebiet: "Landkreis Schwäbisch Hall",
    nahe: ["Michelfeld", "Gaildorf", "Ilshofen", "Crailsheim", "Künzelsau", "Öhringen"],
    sperrmuell: ["Jede Abholung kostet Geld: 42 € für 2 m³, 72 € für 4 m³ und 108 € für 6 m³.", "Die normale Abholung kann bis zu fünf Wochen dauern, gerechnet ab Zahlungseingang.", "Die Quick-Abholung kommt innerhalb einer Woche und kostet 114 € bis 180 €."],
    grenze: "Pro Abholung sind höchstens 6 m³ möglich. Alles muss am Abholtag bis 6 Uhr am Straßenrand stehen, nicht auf dem Grundstück.",
    tipp: "Ein einzelnes Teil können Sie für 12 € auf dem Wertstoffhof Schwäbisch Hall-West abgeben, bis zu 1 m³ für 18 €.",
    amt: "Amt für Abfallwirtschaft, Landratsamt Schwäbisch Hall",
    quellen: [["Sperrmüll, Landkreis Schwäbisch Hall", "https://www.lrasha.de/abfall/abfallarten/sperrmuell"]],
  },
  {
    slug: "aalen", name: "Aalen und Schwäbisch Gmünd", gebiet: "Ostalbkreis",
    nahe: ["Ellwangen", "Oberkochen", "Heubach", "Lorch", "Mutlangen"],
    sperrmuell: ["Ein Entsorgungsschein gilt für bis zu 2 m³, als Abholung oder als kostenlose Abgabe auf dem Wertstoffhof.", "Der Eilservice kostet 30 € und kommt innerhalb von fünf Arbeitstagen.", "Ohne Schein kostet die Abgabe von 1 m³ 78,75 €."],
    grenze: "Einzelne Teile dürfen höchstens 80 kg wiegen und nicht größer als 2 × 1 × 1 Meter sein.",
    tipp: "Nicht genutzte Scheine gelten im nächsten Jahr weiter. Schauen Sie in den Unterlagen nach: Bis zu fünf Scheine, also 10 m³, gehen auf einmal.",
    amt: "Gesellschaft im Ostalbkreis für Abfallbewirtschaftung (GOA)",
    quellen: [["Sperrmüll, GOA", "https://www.goa-online.de/leistungen/leistungen/entsorgungsmoeglichkeiten/sperrmuell-altmetall-elektrogeraete/"], ["Abfallwirtschaftssatzung 2026, Ostalbkreis", "https://www.ostalbkreis.de/sixcms/media.php/26/AbfallwirtschaftssatzungOAK-2026.pdf"]],
  },
  {
    slug: "heidenheim", name: "Heidenheim", gebiet: "Landkreis Heidenheim",
    nahe: ["Giengen an der Brenz", "Herbrechtingen", "Königsbronn", "Steinheim am Albuch", "Gerstetten", "Nattheim"],
    sperrmuell: ["Die Abholung ist in der Haushaltsgebühr enthalten, bis zu 2 m³ je Entsorgungskarte.", "Sie kommt innerhalb von vier bis fünf Wochen nach der Anmeldung.", "Der Express-Service kostet 60 €."],
    grenze: "Einzelne Teile dürfen höchstens 70 kg wiegen und nicht größer als 1,70 × 1,30 Meter sein. Einen großen Schrank müssen Sie also vorher zerlegen.",
    tipp: "Eine zweite Abholung ist möglich, wenn Sie dafür die Entsorgungskarte für Schrott verwenden.",
    amt: "Kreisabfallwirtschaftsbetrieb Heidenheim",
    quellen: [["Sperrmüll, Abfallwirtschaft Heidenheim", "https://www.abfall-hdh.de/abfallsorten/sperrmuell/"]],
  },
  {
    slug: "ulm", name: "Ulm", gebiet: "Stadt Ulm",
    nahe: ["Neu-Ulm", "Blaustein", "Erbach", "Dornstadt", "Langenau", "Laichingen"],
    sperrmuell: ["Einmal im Jahr holt die Stadt bis zu 2 m³ kostenlos ab. Jede weitere Abholung kostet 25 € je 2 m³.", "Viermal im Jahr können Sie bis zu 1 m³ kostenlos auf den Recyclinghof bringen.", "Für Holzmöbel gibt es dort noch einmal vier kostenlose Anlieferungen."],
    grenze: "Von etwa Mitte November bis Anfang März holt die Stadt keinen Sperrmüll ab. Einzelne Teile dürfen höchstens 2,50 Meter lang sein.",
    tipp: "Nehmen Sie den Abfallgebührenbescheid des Haushalts mit. Ohne den Code darauf gibt es keine kostenlose Abgabe.",
    amt: "Entsorgungsbetriebe der Stadt Ulm (EBU)",
    quellen: [["Sperrmüll, EBU Ulm", "https://www.ebu-ulm.de/abfall/muelltrennung-sperrmuell.php"]],
  },
];

/** Links to the guides and towns, shown at the end of every page. */
export const LINKS = `<nav class="orte shell" aria-label="Ratgeber und Orte">
  <div><h2>Ratgeber</h2><ul><li><a href="/kosten">Was kostet eine Entrümpelung?</a></li><li><a href="/haushaltsaufloesung">Haushaltsauflösung nach einem Todesfall</a></li><li><a href="/vermieter">Entrümpelung für Vermieter</a></li></ul></div>
  <div><h2>Hier räumen wir</h2><ul class="orte-list">${ORTE.map((o) => `<li><a href="/entruempelung/${o.slug}">${o.name}</a></li>`).join("")}</ul></div>
</nav>`;
