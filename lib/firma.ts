import F from "@/content/firma.json";
import { OPEN } from "@/lib/site";

const need = (["name", "strasse", "ort", "telefon", "email", "hoster", "hosterAdresse"] as const).filter((k) => !F[k].trim());
/** The site must not open to the public without imprint and privacy details. */
if (OPEN && need.length) throw new Error(`OFFEN=1 geht erst, wenn content/firma.json vollständig ist. Es fehlt: ${need.join(", ")}`);
export const FIRMA = F;
export const FIRMA_DA = need.length === 0;
