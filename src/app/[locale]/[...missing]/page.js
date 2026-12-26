import { notFound } from "next/navigation";

const titles = { en: "Page not found", es: "Página no encontrada", it: "Pagina non trovata" };

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: titles[locale] || titles.en, robots: { index: false } };
}

// Any address under a language that no other page answers: the localized "not found" page, with the site's header.
export default function MissingPage() {
  notFound();
}
