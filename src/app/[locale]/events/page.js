import { Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/EventCard";
import { Pagination } from "@/components/Pagination";
import { TrackableForm } from "@/components/TrackableForm";
import { getEvents, todayIsoDate } from "@/lib/api";
import { eventListCanonicalPath, eventListHasQueryState } from "@/lib/event-list-query";
import { sourceCountryName } from "@/lib/country-names";
import { pageFrom, renderTemplate } from "@/lib/pagination";
import { noIndexFollowRobots, pageSeoMetadata } from "@/lib/seo";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const EVENTS_PAGE_SIZE = 30;
const filterParamKeys = ["search", "city", "country", "source", "status", "from", "to", "timeControl", "sort"];

const getParam = (params, key) => {
  const value = params?.[key];
  return Array.isArray(value) ? value[0] || "" : value || "";
};

const buildPageHref = (locale, filters, page) => {
  const params = new URLSearchParams();
  filterParamKeys.forEach((key) => {
    if (filters[key]) params.set(key, filters[key]);
  });
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/${locale}/events${query ? `?${query}` : ""}`;
};

export async function generateMetadata({ params, searchParams }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getDictionary(locale);
  const query = await searchParams;

  const metadata = pageSeoMetadata({
    locale,
    path: eventListCanonicalPath(),
    title: copy.events.title,
    description: copy.events.description,
  });
  if (eventListHasQueryState(query)) metadata.robots = noIndexFollowRobots;
  return metadata;
}

export default async function EventsPage({ params, searchParams }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const query = await searchParams;
  const defaultFrom = todayIsoDate();
  const requestedFrom = getParam(query, "from");
  const page = pageFrom(getParam(query, "page"));
  const filters = {
    search: getParam(query, "search"),
    city: getParam(query, "city"),
    country: getParam(query, "country"),
    source: getParam(query, "source"),
    status: getParam(query, "status"),
    from: requestedFrom || defaultFrom,
    to: getParam(query, "to"),
    timeControl: getParam(query, "timeControl"),
    sort: getParam(query, "sort"),
  };
  const requestFilters = {
    ...filters,
    country: sourceCountryName(filters.country, locale),
    search: sourceCountryName(filters.search, locale),
    from: requestedFrom,
    activeFrom: requestedFrom ? "" : defaultFrom,
    limit: EVENTS_PAGE_SIZE,
    page,
  };
  const activeFilters = Object.fromEntries(Object.entries(requestFilters).filter(([, value]) => value));
  const { data: events, error, meta } = await getEvents(activeFilters);
  const resultTotal = meta?.total ?? events.length;
  const resultSummary = renderTemplate(copy.events.resultSummary, {
    count: events.length,
    total: resultTotal,
  });
  const linkFilters = {
    ...filters,
    from: requestedFrom,
  };
  const newestAdded = filters.sort === "recent";
  const activeFilterCount = filterParamKeys.filter((key) => key !== "sort" && linkFilters[key]).length;

  return (
    <main className="page">
      <section className="page-header">
        <p className="eyebrow">{copy.events.eyebrow}</p>
        <h1>{copy.events.title}</h1>
      </section>

      <details className="filter-panel">
        <summary className="filter-panel-summary">
          <span>{copy.events.filters}</span>
          {activeFilterCount ? <span className="filter-panel-count">{activeFilterCount}</span> : null}
        </summary>
        <TrackableForm
          action={`/${locale}/events`}
          className="filter-bar filter-panel-body"
          eventName="events_filter_apply"
          routeType="events"
        >
          {filters.sort ? <input type="hidden" name="sort" value={filters.sort} /> : null}
          <label>
            {copy.events.search}
            <input name="search" defaultValue={filters.search} placeholder={copy.events.searchPlaceholder} />
          </label>
          <label>
            {copy.events.city}
            <input name="city" defaultValue={filters.city} />
          </label>
          <label>
            {copy.events.country}
            <input name="country" defaultValue={filters.country} placeholder={copy.events.countryPlaceholder} />
          </label>
          <label>
            {copy.events.source}
            <input name="source" defaultValue={filters.source} placeholder={copy.events.sourcePlaceholder} />
          </label>
          <label>
            {copy.events.status}
            <select name="status" defaultValue={filters.status}>
              <option value="">{copy.events.any}</option>
              <option value="published">{copy.events.published}</option>
              <option value="completed">{copy.events.completed}</option>
            </select>
          </label>
          <label>
            {copy.events.from}
            <input type="date" name="from" defaultValue={filters.from} />
          </label>
          <label>
            {copy.events.to}
            <input type="date" name="to" defaultValue={filters.to} />
          </label>
          <button className="button" type="submit">
            <Search size={18} aria-hidden="true" />
            {copy.events.apply}
          </button>
        </TrackableForm>
      </details>

      {error ? <div className="state state-warning">{copy.events.apiError}</div> : null}
      {!error && events.length === 0 ? <div className="state">{copy.events.empty}</div> : null}
      {events.length ? (
        <>
          <div className="results-toolbar">
            <p>{resultSummary}</p>
            <Link
              className="button button-small button-ghost"
              href={buildPageHref(locale, { ...linkFilters, sort: newestAdded ? "" : "recent" }, 1)}
            >
              {newestAdded ? copy.events.sortByDate : copy.events.sortNewest}
            </Link>
          </div>
          <Pagination copy={copy.events} hrefFor={(page) => buildPageHref(locale, linkFilters, page)} meta={meta} />
          <section className="event-grid" aria-label={copy.events.results}>
            {events.map((event) => (
              <EventCard copy={copy} event={event} key={event._id} locale={locale} />
            ))}
          </section>
          <Pagination copy={copy.events} hrefFor={(page) => buildPageHref(locale, linkFilters, page)} meta={meta} />
        </>
      ) : null}
    </main>
  );
}
