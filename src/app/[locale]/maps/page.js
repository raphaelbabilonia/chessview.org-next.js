import { notFound } from "next/navigation";
import { MapsExplorer } from "@/components/MapsExplorer";
import { getUpcomingEventCatalog } from "@/lib/api";
import { buildMapCoverage } from "@/lib/coverage";
import { packMapEvents } from "@/lib/map-events";
import { pageSeoMetadata } from "@/lib/seo";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getDictionary(locale);

  return pageSeoMetadata({
    locale,
    path: "/maps",
    title: copy.coverage.seoTitle,
    description: copy.coverage.description,
  });
}

export default async function MapsPage({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const { data: events, error } = await getUpcomingEventCatalog();
  const { events: mapEvents, ...mapCoverage } = buildMapCoverage(Array.isArray(events) ? events : [], locale);
  const coverage = { ...mapCoverage, packedEvents: packMapEvents(mapEvents, `/${locale}/events/`) };
  const mapCopy = { coverage: copy.coverage };

  return (
    <main className="page maps-page">
      <section className="maps-hero">
        <p className="eyebrow">{copy.coverage.eyebrow}</p>
        <h1>{copy.coverage.title}</h1>
        <p>{copy.coverage.description}</p>
      </section>

      {error ? <div className="state state-warning">{copy.coverage.apiError}</div> : null}
      {!error && coverage.totalTournaments === 0 ? <div className="state">{copy.coverage.empty}</div> : null}
      {coverage.totalTournaments ? <MapsExplorer copy={mapCopy} coverage={coverage} locale={locale} /> : null}
    </main>
  );
}
