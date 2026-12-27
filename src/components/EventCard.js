import { Clock, ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { displaySourceName, eventSourceCredit } from "@/lib/event-title";
import { eventDates, formatCardDateRange, formatCountryName, formatTimeControl } from "@/lib/format";
import { countryHref, localizedEventHref } from "@/lib/tournament";

const hostnameFor = (href) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const sameHost = (first, second) => {
  const firstHost = hostnameFor(first);
  const secondHost = hostnameFor(second);
  return Boolean(firstHost && secondHost && firstHost === secondHost);
};

const originalSiteInfo = (event) => {
  const links = event.externalLinks || [];
  const website = links.find((link) => link.url && link.type === "website");
  const source = links.find((link) => link.url && link.type === "source");
  const firstLink = links.find((link) => link.url);
  const href = event.websiteUrl || website?.url || event.source?.url || source?.url || firstLink?.url || "";
  if (!href) return null;

  const sourceName = displaySourceName(event.source?.name);
  const label = sourceName && sameHost(href, event.source?.url) ? sourceName : hostnameFor(href) || sourceName;

  return {
    href,
    label,
  };
};

const roundsLabel = (copy, count) => {
  const rounds = Number(count || 0);
  if (!rounds) return "";
  return `${rounds} ${rounds === 1 ? copy.card.round : copy.card.rounds}`;
};

export function EventCard({ copy, event, locale }) {
  const locationLabel = [event.city, formatCountryName(event.country, locale)].filter(Boolean).join(", ");
  const days = eventDates(event);
  const cardDate = formatCardDateRange(days.startDate, days.endDate, locale);
  const timeControl = formatTimeControl(event.timeControl, locale, copy.card.timeControlTba);
  const timeDetails = [timeControl, roundsLabel(copy, event.roundsCount)].filter(Boolean).join(" - ");
  const sourceInfo = originalSiteInfo(event);
  const sourceName = eventSourceCredit(event) || event.sourceOrganizerName || copy.event.source;

  return (
    <article className="event-card">
      <div className="event-card-header">
        <time className="event-card-date" dateTime={event.startDate} title={cardDate.accessible}>
          <span className="event-card-date-primary">{cardDate.primary}</span>
          {cardDate.secondary ? <span className="event-card-date-secondary">{cardDate.secondary}</span> : null}
        </time>
        <div className="event-card-main">
          <div className="event-card-title-row">
            <h3>{event.title}</h3>
            {event.status && event.status !== "published" ? <StatusBadge labels={copy.status} value={event.status} /> : null}
          </div>
          <p className="event-card-source">{sourceName}</p>
        </div>
      </div>
      <div className="event-meta-grid">
        <span>
          <MapPin size={16} aria-hidden="true" />
          {event.country ? (
            <Link href={`/${locale}${countryHref(event.country)}`}>
              {locationLabel}
            </Link>
          ) : (
            event.city || copy.card.locationTba
          )}
        </span>
        <span>
          <Clock size={16} aria-hidden="true" />
          {timeDetails}
        </span>
      </div>
      <div className="event-card-actions">
        <Link
          className="button button-small"
          data-tracking-entity-id={event._id}
          data-tracking-entity-slug={event.slug}
          data-tracking-entity-title={event.title}
          data-tracking-entity-type="event"
          data-tracking-event="event_view_details"
          data-tracking-placement="event_card"
          href={localizedEventHref(locale, event)}
        >
          {copy.card.seeMore}
        </Link>
        {sourceInfo ? (
          <a
            className="button button-small button-ghost event-source-button"
            data-tracking-entity-id={event._id}
            data-tracking-entity-slug={event.slug}
            data-tracking-entity-title={event.title}
            data-tracking-entity-type="event"
            data-tracking-event="event_original_click"
            data-tracking-outbound-url={sourceInfo.href}
            data-tracking-placement="event_card"
            href={sourceInfo.href}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink size={16} aria-hidden="true" />
            <span>{sourceInfo.label || copy.card.originalSite}</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
