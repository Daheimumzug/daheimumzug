export const metadata = { title: "Seite nicht gefunden | Was soll weg?" };

export default function NotFound() {
  return (
    <main className="missing">
      <h1>Diese Seite gibt es nicht.</h1>
      <p>Den Richtpreis für Ihre Entrümpelung finden Sie auf der Startseite.</p>
      {/* A full page load on purpose: the calculator script only runs then. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="main-button" href="/">Zur Startseite</a>
    </main>
  );
}
