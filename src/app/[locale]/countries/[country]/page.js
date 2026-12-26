import { notFound } from "next/navigation";
import { EventCard } from "@/components/EventCard";
import { Pagination } from "@/components/Pagination";
import { getAllUpcomingEvents } from "@/lib/api";
import { inCountry } from "@/lib/country-names";
import { paginate } from "@/lib/pagination";
import { noIndexFollowRobots, pageSeoMetadata } from "@/lib/seo";
import { countryHref, slugifySegment } from "@/lib/tournament";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const EVENTS_PER_PAGE = 30;
const pageQuery = (page) => (page > 1 ? `?page=${page}` : "");

const titleCase = (value) =>
  String(value || "global")
    .split("-")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");

async function loadCountryEvents(countrySlug) {
  const label = titleCase(countrySlug);
  const { data: events, error } = await getAllUpcomingEvents({ country: label });
  return {
    data: events.filter((event) => slugifySegment(event.country || "global") === countrySlug),
    error,
  };
}

export async function generateMetadata({ params, searchParams }) {
  const { country, locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const { data: events, error } = await loadCountryEvents(country);
  if (!error && events.length === 0) notFound();

  const label = events[0]?.country || titleCase(country);
  const heading = `${copy.events.countryTitle} ${inCountry(label, locale)}`;
  const { meta } = paginate(events, (await searchParams)?.page, EVENTS_PER_PAGE);
  const path = countryHref(label) + pageQuery(meta.page);

  const metadata = pageSeoMetadata({
    locale,
    path,
    title: heading,
    description: `${heading}: ${copy.events.listingFacts}`,
  });
  if (!error && events.length < 5) metadata.robots = noIndexFollowRobots;
  return metadata;
}

export default async function CountryEventsPage({ params, searchParams }) {
  const { country, locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const { data: events, error } = await loadCountryEvents(country);
  if (!error && events.length === 0) notFound();
  const place = inCountry(events[0]?.country || titleCase(country), locale);
  const { items, meta } = paginate(events, (await searchParams)?.page, EVENTS_PER_PAGE);
  const hrefFor = (page) => `/${locale}${countryHref(events[0]?.country || titleCase(country))}${pageQuery(page)}`;

  return (
    <main className="page">
      <section className="page-header">
        <p className="eyebrow">{copy.events.country}</p>
        <h1>
          {copy.events.countryTitle} {place}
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
