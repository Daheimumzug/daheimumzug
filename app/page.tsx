import { readFileSync } from "node:fs";
import { join } from "node:path";

// The page is one static document: markup in content/home.html, calculator
// (prices, places, steps) in content/home.js, styles in app/globals.css.
const read = (name: string) =>
  readFileSync(join(process.cwd(), "content", name), "utf8");

export const dynamic = "force-static";

export default function Home() {
  const html = `${read("home.html")}<script>${read("home.js")}</script>`;
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
