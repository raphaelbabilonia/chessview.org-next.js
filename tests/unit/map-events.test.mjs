import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { packMapEvents, unpackMapEvents } from "../../src/lib/map-events.js";

const countries = [
  { country: "Italy", countryKey: "italy", flagCode: "it", label: "Italia" },
  { country: "Location TBA", countryKey: "location-tba", flagCode: "xx", label: "Location TBA" },
];

const mapEvent = (overrides = {}) => ({
  _id: "event-1",
  title: "Open di Cuneo",
  href: "/it/events/open-di-cuneo",
  city: "Cuneo",
  region: "Piemonte",
  startDate: "2027-01-02T00:00:00.000Z",
  endDate: "2027-01-05T00:00:00.000Z",
  liveNow: false,
  country: "Italy",
  countryKey: "italy",
  countryFlagCode: "it",
  countryLabel: "Italia",
  sourceName: "Vesus",
  timeControl: "standard",
  tournamentType: "classical",
  globeCoordinates: [7.5478, 44.3845],
  anchor: { x: 500.12, y: 120.4 },
  marker: { x: 501.9, y: 121, radius: 1.85 },
  ...overrides,
});

const roundTrip = (events) =>
  unpackMapEvents(JSON.parse(JSON.stringify(packMapEvents(events, "/it/events/"))), countries);

describe("map events on the wire", () => {
  it("gives the browser the same tournaments that were packed", () => {
    const events = [
      mapEvent(),
      // One day, at a given hour, in a city that is its own region.
      mapEvent({
        _id: "event-2",
        region: "Cuneo",
        startDate: "2027-01-02T09:30:00.000Z",
        endDate: "2027-01-02T09:30:00.000Z",
        liveNow: true,
        tournamentType: "blitz",
      }),
      // On the equator and the Greenwich meridian, zero is a place like another.
      mapEvent({ _id: "event-3", globeCoordinates: [0, 0], anchor: { x: 0, y: 0 }, marker: { x: 0, y: 0, radius: 1.85 } }),
      // Not on the map, with nothing known about it.
      mapEvent({
        _id: "event-4",
        title: "Torneo “misterioso”",
        href: "/it/tornei/event-4",
        city: "",
        region: "Area TBA",
        startDate: "",
        endDate: "",
        country: "Location TBA",
        countryKey: "location-tba",
        countryFlagCode: "xx",
        countryLabel: "Location TBA",
        sourceName: "",
        timeControl: "",
        globeCoordinates: undefined,
        anchor: undefined,
        marker: undefined,
      }),
    ];
    assert.deepEqual(roundTrip(events), events);
  });

  it("writes a repeated country and source once", () => {
    const packed = JSON.stringify(packMapEvents(Array.from({ length: 50 }, (_, index) => mapEvent({ _id: `e${index}` })), "/it/events/"));
    assert.equal(packed.split("Vesus").length - 1, 1);
    assert.equal(packed.split("italy").length - 1, 1);
    assert.equal(packed.includes("Italia"), false);
  });
});
