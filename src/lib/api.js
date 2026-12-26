import { withCleanTitle } from "./event-title.js";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:5000/api";

const trimTrailingSlash = (value) => String(value || "").replace(/\/+$/, "");

const apiBaseUrl = trimTrailingSlash(process.env.API_BASE_URL || DEFAULT_API_BASE_URL);
const backendBaseUrl = apiBaseUrl.replace(/\/api$/, "");
const isProduction = process.env.NODE_ENV === "production";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params)
      .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "")
  );

export async function apiFetch(path, { searchParams, revalidate = 120, fallback = null } = {}) {
  const url = new URL(`${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`);
  Object.entries(cleanParams(searchParams)).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  try {
    const fetchOptions = {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    };

    if (isProduction) {
      fetchOptions.next = { revalidate };
    } else {
      fetchOptions.cache = "no-store";
    }

    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      return {
        data: fallback,
        meta: null,
        error: `API request failed with status ${response.status}`,
        status: response.status,
        notFound: response.status === 404,
      };
    }

    const payload = await response.json();
    return {
      data: payload?.data ?? fallback,
      meta: payload?.meta ?? null,
      error: null,
      status: response.status,
      notFound: false,
    };
  } catch (error) {
    return {
      data: fallback,
      meta: null,
      error: error.message,
      status: 0,
      notFound: false,
    };
  }
}

const withCleanTitles = (result) => ({
  ...result,
  data: Array.isArray(result.data) ? result.data.map(withCleanTitle) : withCleanTitle(result.data),
});

export const getEvents = async (filters = {}) =>
  withCleanTitles(await apiFetch("/events", {
    searchParams: filters,
    revalidate: 120,
    fallback: [],
  }));

export const getEventCatalog = async (filters = {}) =>
  withCleanTitles(await apiFetch("/events/catalog", {
    searchParams: filters,
    revalidate: 300,
    fallback: [],
  }));

export const getEventFacets = (filters = {}) =>
  apiFetch("/events/facets", {
    searchParams: filters,
    revalidate: 300,
    fallback: { countries: [], cities: [], timeControls: [] },
  });

export const todayIsoDate = (date = new Date()) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())).toISOString().slice(0, 10);

export const getUpcomingEvents = (filters = {}) =>
  getEvents({
    activeFrom: todayIsoDate(),
    limit: 100,
    ...filters,
  });

export const getUpcomingEventCatalog = () => getEventCatalog();

export async function getAllEvents(filters = {}, { pageSize = 100 } = {}) {
  const events = [];
  let page = 1;
  let lastMeta = null;

  while (page <= 100) {
    const result = await getEvents({
      ...filters,
      limit: pageSize,
      page,
    });

    if (result.error) {
      return {
        ...result,
        data: events,
        meta: lastMeta,
      };
    }

    const pageEvents = Array.isArray(result.data) ? result.data : [];
    events.push(...pageEvents);
    lastMeta = result.meta;
    if (!result.meta?.hasNext || pageEvents.length === 0) break;
    page += 1;
  }

  return {
    data: events,
    error: null,
    meta: {
      ...(lastMeta || {}),
      count: events.length,
      fetched: events.length,
      truncated: Boolean(lastMeta?.hasNext && page > 100),
    },
    notFound: false,
    status: 200,
  };
}

export const getAllUpcomingEvents = (filters = {}, options) =>
  getAllEvents(
    {
      activeFrom: todayIsoDate(),
      ...filters,
    },
    options,
  );

// Not cached: Next keeps a stale entry when revalidation returns 404, so a removed event would stay online.
export const getEvent = async (id) =>
  withCleanTitles(await apiFetch(`/events/${encodeURIComponent(id)}`, {
    revalidate: 0,
    fallback: null,
  }));

export const backendAssetUrl = (value = "") => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${backendBaseUrl}${value.startsWith("/") ? value : `/${value}`}`;
};
