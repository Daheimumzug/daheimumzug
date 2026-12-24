import P from "@/content/preise.json";

const euro = (n: number) => `${n.toLocaleString("de-DE")} €`;
export const span = ([a, b]: number[]) => `${a.toLocaleString("de-DE")} bis ${euro(b)}`;
/** The same prices the calculator uses, for a normally filled object on the ground floor. */
export const PREISE: [string, string][] = [
  ["Ein einzelnes Möbelstück", span(P.m1)],
  ["Keller oder Garage", span(P.ob.k)],
  ["Ein Zimmer", span(P.ob.z)],
  ["Wohnung bis 40 m²", span(P.ob.w4)],
  ["Wohnung bis 60 m²", span(P.ob.w6)],
  ["Wohnung bis 80 m²", span(P.ob.w8)],
  ["Haus bis 130 m²", span(P.ob.h)],
  ["Haus bis 200 m²", span(P.ob.h2)],
];
export const HALTEVERBOT = euro(P.halteverbot);
