import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const alt = "Was soll weg? Entrümpelung in Stuttgart und Umgebung";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
const font = (weight: 400 | 700) => ({ name: "Inter", weight, data: readFileSync(join(process.cwd(), `assets/fonts/Inter-${weight}.ttf`)) });

/** Picture shown when somebody shares a link, for example in WhatsApp. */
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 90px", background: "#F8F7F4", color: "#122026", fontFamily: "Inter" }}>
      <svg width="130" height="130" viewBox="0 0 50 50"><path d="M7 23v19h29V24M3 24 21 7l16 15h9m-7-7 7 7-7 7" fill="none" stroke="#0F5C6E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M17 42V29h9v13" fill="#F5B727" stroke="#122026" strokeWidth="1.7" /></svg>
      <div style={{ fontSize: 128, fontWeight: 700, letterSpacing: -6, marginTop: 14 }}>Was soll weg?</div>
      <div style={{ fontSize: 42, color: "#475A61", marginTop: 16 }}>Entrümpelung in Stuttgart und Umgebung</div>
      <div style={{ display: "flex", marginTop: 44 }}><div style={{ background: "#F5B727", border: "3px solid #122026", borderRadius: 22, padding: "18px 34px", fontSize: 36, fontWeight: 700 }}>Richtpreis ohne Kontaktdaten</div></div>
    </div>,
    { ...size, fonts: [font(400), font(700)] },
  );
}
