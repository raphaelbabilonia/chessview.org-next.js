"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const copyByLocale = {
  en: {
    eyebrow: "Not found",
    title: "Page not found",
    body: "The tournament may have been removed, or the address may be mistyped. The full calendar is one tap away.",
    events: "Browse events",
    home: "Home",
  },
  es: {
    eyebrow: "No encontrado",
    title: "Página no encontrada",
    body: "Puede que el torneo se haya retirado o que la dirección esté mal escrita. El calendario completo está a un clic.",
    events: "Ver eventos",
    home: "Inicio",
  },
  it: {
    eyebrow: "Non trovato",
    title: "Pagina non trovata",
    body: "Il torneo potrebbe essere stato rimosso, oppure l'indirizzo è scritto male. Il calendario completo è a un clic.",
    events: "Vedi eventi",
    home: "Home",
  },
};

export function LocalizedNotFound() {
  const segment = usePathname()?.split("/")[1];
  const locale = copyByLocale[segment] ? segment : "en";
  const copy = copyByLocale[locale];

  // A not-found page has no metadata of its own in the visitor's language.
  useEffect(() => {
    document.title = `${copy.title} | ChessView`;
  }, [copy.title]);

  return (
    <main className="page">
      <section className="info-panel">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="muted">{copy.body}</p>
        <div className="button-row">
          <Link className="button" href={`/${locale}/events`}>
            {copy.events}
          </Link>
          <Link className="button button-ghost" href={`/${locale}`}>
            {copy.home}
          </Link>
        </div>
      </section>
    </main>
  );
}
