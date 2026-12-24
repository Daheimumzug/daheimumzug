import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ORTE, STAND } from "@/lib/orte";
import { meta, Preise, Seite } from "@/app/seite";

export const dynamicParams = false;
export const generateStaticParams = () => ORTE.map((o) => ({ ort: o.slug }));

export async function generateMetadata({ params }: PageProps<"/entruempelung/[ort]">): Promise<Metadata> {
  const { ort } = await params, o = ORTE.find((x) => x.slug === ort);
  return o ? meta(`/entruempelung/${o.slug}`, `Entrümpelung in ${o.name}`, `Keller, Wohnung oder Haus in ${o.name} räumen lassen. Richtpreise ohne Kontaktdaten und die Sperrmüllregeln vor Ort.`) : {};
}

export default async function Page({ params }: PageProps<"/entruempelung/[ort]">) {
  const { ort } = await params, o = ORTE.find((x) => x.slug === ort);
  if (!o) notFound();
  return (
    <Seite path={`/entruempelung/${o.slug}`} title={`Entrümpelung in ${o.name}`} ort={o.name}
      lead={`Wir räumen Keller, Wohnungen und Häuser in ${o.name} und Umgebung. Hier sehen Sie, was das ungefähr kostet und wann der Sperrmüll reicht.`}>
      <section>
        <h2>Reicht der Sperrmüll?</h2>
        <p>Für ein paar Möbel oft ja. So ist es geregelt ({o.gebiet}):</p>
        <ul>{o.sperrmuell.map((s) => <li key={s}>{s}</li>)}</ul>
        <p><strong>Gut zu wissen:</strong> {o.grenze}</p>
        <p><strong>Tipp:</strong> {o.tipp}</p>
        <p className="text-small">Stand {STAND}. Zuständig: {o.amt}. Quelle: {o.quellen.map(([name, url], i) => <span key={url}>{i ? ", " : ""}<a href={url} rel="noopener">{name}</a></span>)}. Gebühren können sich ändern.</p>
      </section>
      <section>
        <h2>Wann lohnt sich eine Entrümpelung?</h2>
        <p>Wenn mehr weg soll, als der Sperrmüll mitnimmt. In einer eingerichteten Wohnung mit 60 m² stehen grob geschätzt 15 bis 30 m³. Eine Entrümpelung lohnt sich auch, wenn niemand tragen kann oder ein Übergabetermin feststeht.</p>
        <p>Wir tragen, zerlegen und entsorgen alles und übergeben besenrein.</p>
      </section>
      <section><h2>Richtpreise für {o.name}</h2><Preise /></section>
      <section>
        <h2>Orte in der Nähe</h2>
        <p>Wir kommen auch in die Umgebung, zum Beispiel nach {o.nahe.slice(0, -1).join(", ")} und {o.nahe.at(-1)}. Einzelne Möbel holen wir bis etwa 30 Kilometer rund um Stuttgart ab.</p>
      </section>
    </Seite>
  );
}
