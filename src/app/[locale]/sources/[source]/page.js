import { notFound } from "next/navigation";
import { EventCard } from "@/components/EventCard";
import { Pagination } from "@/components/Pagination";
import { getAllUpcomingEvents } from "@/lib/api";
import { paginate } from "@/lib/pagination";
import { noIndexFollowRobots, pageSeoMetadata } from "@/lib/seo";
import { slugifySegment, sourceHref } from "@/lib/tournament";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const EVENTS_PER_PAGE = 30;
const pageQuery = (page) => (page > 1 ? `?page=${page}` : "");

const labelFromSlug = (value) =>
  String(value || "source")
    .split("-")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");

async function loadSourceEvents(sourceSlug) {
  const label = labelFromSlug(sourceSlug);
  const { data: events, error } = await getAllUpcomingEvents({ source: label });
  return {
    data: events.filter((event) => slugifySegment(event.source?.name || "unknown") === sourceSlug),
    error,
  };
}

export async function generateMetadata({ params, searchParams }) {
  const { locale, source } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const { data: events, error } = await loadSourceEvents(source);
  if (!error && events.length === 0) notFound();

  const label = events[0]?.source?.name || labelFromSlug(source);
  const { meta } = paginate(events, (await searchParams)?.page, EVENTS_PER_PAGE);
  const path = sourceHref(label) + pageQuery(meta.page);

  const metadata = pageSeoMetadata({
    locale,
    path,
    title: `${copy.events.sourceTitle} ${label}`,
    description: `${copy.events.sourceTitle} ${label}: ${copy.events.listingFacts}`,
  });
  if (!error && events.length < 5) metadata.robots = noIndexFollowRobots;
  return metadata;
}

export default async function SourceEventsPage({ params, searchParams }) {
  const { locale, source } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const { data: events, error } = await loadSourceEvents(source);
  if (!error && events.length === 0) notFound();

  const label = events[0]?.source?.name || labelFromSlug(source);
  const { items, meta } = paginate(events, (await searchParams)?.page, EVENTS_PER_PAGE);
  const hrefFor = (page) => `/${locale}${sourceHref(label)}${pageQuery(page)}`;

  return (
    <main className="page">
      <section className="page-header">
        <p className="eyebrow">{copy.events.source}</p>
        <h1>
          {copy.events.sourceTitle} {label}
        </h1>
      </section>

      {error ? <div className="state state-warning">{copy.events.apiError}</div> : null}
      {!error && events.length === 0 ? <div className="state">{copy.events.empty}</div> : null}
      {events.length ? (
        <>
          <Pagination copy={copy.events} hrefFor={hrefFor} meta={meta} />
          <section className="event-grid" aria-label={copy.events.results}>
            {items.map((event) => (
              <EventCard copy={copy} event={event} key={event._id} locale={locale} />
            ))}
          </section>
          <Pagination copy={copy.events} hrefFor={hrefFor} meta={meta} />
        </>
      ) : null}
    </main>
  );
}
