import { getAllUpcomingEvents, getUpcomingEventCatalog } from "./api.js";
import { slugifySegment } from "./tournament.js";

const groups = {
  country: (event) => event.country || "global",
  source: (event) => event.source?.name || "unknown",
};

export const labelFromSlug = (slug) =>
  String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");

// The upcoming tournaments of one country or source page. The address holds a simplified name, and the API filters
// by the exact one: "chess-results" is "Chess-Results", not "Chess Results". When the plain guess finds nothing,
// the catalog says which real name the address stands for.
export async function loadEventGroup(kind, slug, { listEvents = getAllUpcomingEvents, catalog = getUpcomingEventCatalog } = {}) {
  const nameOf = groups[kind];
  const load = async (name) => {
    const { data, error } = await listEvents({ [kind]: name });
    return { data: data.filter((event) => slugifySegment(nameOf(event)) === slug), error };
  };

  const guess = labelFromSlug(slug);
  const found = await load(guess);
  if (found.error || found.data.length) return found;

  const { data: all, error } = await catalog();
  if (error) return { data: [], error };
  const match = all.find((event) => slugifySegment(nameOf(event)) === slug);
  const name = match && nameOf(match);
  return name && name !== guess ? load(name) : found;
}
