import { ExternalLink, Search } from "lucide-react";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/NewsCard";
import { Pagination } from "@/components/Pagination";
import { TrackableForm } from "@/components/TrackableForm";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getNewsItems } from "@/lib/news";
import { pageFrom, renderTemplate } from "@/lib/pagination";
import { pageSeoMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const revalidate = 60;

const NEWS_PAGE_SIZE = 12;
const newsFilterParamKeys = ["search", "source"];

const getParam = (params, key) => {
  const value = params?.[key];
  return Array.isArray(value) ? value[0] || "" : value || "";
};

const buildPageHref = (locale, filters, page) => {
  const params = new URLSearchParams();
  newsFilterParamKeys.forEach((key) => {
    if (filters[key]) params.set(key, filters[key]);
  });
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/${locale}/news${query ? `?${query}` : ""}`;
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getDictionary(locale);

  return pageSeoMetadata({
    locale,
    path: "/news",
    title: copy.news.title,
    description: copy.news.description,
  });
}

export default async function NewsPage({ params, searchParams }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale);
  const query = await searchParams;
  const page = pageFrom(getParam(query, "page"));
  const filters = {
    search: getParam(query, "search"),
    source: getParam(query, "source"),
  };
  const fetchPage = (pageNumber) => getNewsItems({ ...filters, limit: NEWS_PAGE_SIZE, page: pageNumber });
  let result = await fetchPage(page);
  if (page > 1 && !result.error && result.meta?.pages && page > result.meta.pages) result = await fetchPage(result.meta.pages);
  const { error, meta } = result;
  const pageItems = Array.isArray(result.data) ? result.data : [];
  const sources = Array.isArray(meta?.sources) ? meta.sources : [];
  const paginationMeta = meta;
  const resultSummary = renderTemplate(copy.news.resultSummary, {
    count: pageItems.length,
    total: meta?.total ?? pageItems.length,
  });
  const activeFilterCount = newsFilterParamKeys.filter((key) => filters[key]).length;
  const hasSelectedSource = sources.some((source) => source.name === filters.source);
  const newsJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: copy.news.title,
    url: `${siteConfig.url}/${locale}/news`,
    numberOfItems: pageItems.length,
    itemListElement: pageItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: item.url,
      name: item.title,
    })),
  };

  return (
    <main className="page">
      <JsonLd data={newsJsonLd} id={`news-jsonld-${locale}`} />
      <section className="page-header news-page-header">
        <p className="eyebrow">{copy.news.eyebrow}</p>
        <h1>{copy.news.title}</h1>
      </section>

      <details className="filter-panel">
        <summary className="filter-panel-summary">
          <span>{copy.news.filters}</span>
          {activeFilterCount ? <span className="filter-panel-count">{activeFilterCount}</span> : null}
        </summary>
        <TrackableForm
          action={`/${locale}/news`}
          className="filter-bar filter-bar-compact filter-panel-body"
          eventName="news_filter_apply"
          routeType="news"
        >
          <label>
            {copy.news.search}
            <input name="search" defaultValue={filters.search} placeholder={copy.news.searchPlaceholder} />
          </label>
          <label>
            {copy.news.source}
            <select name="source" defaultValue={filters.source}>
              <option value="">{copy.news.allSources}</option>
              {filters.source && !hasSelectedSource ? <option value={filters.source}>{filters.source}</option> : null}
              {sources.map((source) => (
                <option value={source.name} key={source.name}>
                  {source.name}
                </option>
              ))}
            </select>
          </label>
          <button className="button" type="submit">
            <Search size={18} aria-hidden="true" />
            {copy.news.apply}
          </button>
        </TrackableForm>
      </details>

      {error ? <div className="state state-warning">{copy.news.apiError}</div> : null}
      {!error && pageItems.length === 0 ? <div className="state">{copy.news.empty}</div> : null}
      {pageItems.length ? (
        <>
          <div className="results-toolbar">
            <p>{resultSummary}</p>
          </div>
          <Pagination copy={copy.news} hrefFor={(page) => buildPageHref(locale, filters, page)} meta={paginationMeta} />
          <section className="news-grid news-grid-large" aria-label={copy.news.latest}>
            {pageItems.map((item) => (
              <NewsCard copy={copy} item={item} key={item.id} locale={locale} />
            ))}
          </section>
          <Pagination copy={copy.news} hrefFor={(page) => buildPageHref(locale, filters, page)} meta={paginationMeta} />
        </>
      ) : null}

      {sources.length ? (
        <section className="source-strip" aria-label={copy.news.sources}>
          <p>{copy.news.sources}</p>
          <div>
            {sources.map((source) => (
              <a
                data-tracking-entity-title={source.name}
                data-tracking-entity-type="news_source"
                data-tracking-event="news_original_click"
                data-tracking-outbound-url={source.url}
                data-tracking-placement="news_source_strip"
                href={source.url}
                key={source.name}
                rel="noreferrer"
                target="_blank"
              >
                {source.name}
                <span>{source.count}</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
