// The map page sends every coming tournament to the browser. As plain records
// the field names, country and source were repeated for each one, nearly two
// megabytes for a phone to read. As rows they are written once.
const DAY_START = "T00:00:00.000Z";
const packDate = (value) => (value.endsWith(DAY_START) ? value.slice(0, 10) : value);
const unpackDate = (value) => (value.length === 10 ? `${value}${DAY_START}` : value);

export const packMapEvents = (events, hrefBase) => {
  const shared = [];
  const indexes = new Map();
  const share = (value) => {
    if (!indexes.has(value)) indexes.set(value, shared.push(value) - 1);
    return indexes.get(value);
  };

  const rows = events.map((event) => [
    event._id,
    event.title,
    event.href.startsWith(hrefBase) ? event.href.slice(hrefBase.length) : event.href,
    event.city,
    event.region === event.city ? 0 : event.region,
    packDate(event.startDate),
    event.endDate === event.startDate ? 0 : packDate(event.endDate),
    event.liveNow ? 1 : 0,
    share(event.countryKey),
    share(event.sourceName),
    share(event.timeControl),
    share(event.tournamentType),
    ...(event.marker
      ? [
          ...event.globeCoordinates,
          event.anchor.x,
          event.anchor.y,
          event.marker.x,
          event.marker.y,
          event.marker.radius,
        ]
      : []),
  ]);

  return { hrefBase, rows, shared };
};

export const unpackMapEvents = ({ hrefBase, rows, shared }, countries) => {
  const countryByKey = new Map(countries.map((country) => [country.countryKey, country]));

  return rows.map((row) => {
    const [_id, title, href, city, region, startDate, endDate, liveNow, countryKey, sourceName, timeControl, type] = row;
    const [longitude, latitude, anchorX, anchorY, markerX, markerY, radius] = row.slice(12);
    const country = countryByKey.get(shared[countryKey]);
    const placed = longitude !== undefined;

    return {
      _id,
      title,
      href: href.startsWith("/") ? href : `${hrefBase}${href}`,
      city,
      region: region === 0 ? city : region,
      startDate: unpackDate(startDate),
      endDate: unpackDate(endDate === 0 ? startDate : endDate),
      liveNow: liveNow === 1,
      country: country.country,
      countryKey: country.countryKey,
      countryFlagCode: country.flagCode,
      countryLabel: country.label,
      sourceName: shared[sourceName],
      timeControl: shared[timeControl],
      tournamentType: shared[type],
      globeCoordinates: placed ? [longitude, latitude] : undefined,
      anchor: placed ? { x: anchorX, y: anchorY } : undefined,
      marker: placed ? { x: markerX, y: markerY, radius } : undefined,
    };
  });
};
