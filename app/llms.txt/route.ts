import { BRAND, SITE_URL } from "@/lib/site";
import { ORTE } from "@/lib/orte";
import { PREISE } from "@/lib/preise";

export const dynamic = "force-static";

/** Short plain-text overview for AI assistants, made from the same data as the pages. */
export function GET() {
  const text = `# ${BRAND}

> Entrümpelung und Haushaltsauflösung in Stuttgart und Umgebung. Der Richtpreis ist sofort online zu sehen, ohne Kontaktdaten. Der Festpreis folgt schriftlich nach Fotos, Videoanruf oder Besichtigung.

Im Grundpreis enthalten: Räumen, Entsorgen, besenreine Übergabe. Nicht enthalten: Sondermüll, Einbauküche, Klavier, Tresor und Endreinigung.
Umzüge bieten wir nicht an.

## Richtpreise (normal gefüllt, Erdgeschoss, mit Umsatzsteuer)

${PREISE.map(([name, price]) => `- ${name}: ${price}`).join("\n")}

## Seiten

- [Richtpreis berechnen](${SITE_URL}/)
- [Was kostet eine Entrümpelung?](${SITE_URL}/kosten)
- [Haushaltsauflösung nach einem Todesfall](${SITE_URL}/haushaltsaufloesung)
- [Entrümpelung für Vermieter](${SITE_URL}/vermieter)

## Orte mit Regeln zum Sperrmüll

${ORTE.map((o) => `- [${o.name}](${SITE_URL}/entruempelung/${o.slug}): ${o.sperrmuell[0]}`).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
