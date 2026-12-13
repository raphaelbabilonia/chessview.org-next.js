import assert from "node:assert/strict";
import test from "node:test";
import { eventDates, eventDay, eventTimeZone, formatCardDateRange, formatDateRange } from "../../src/lib/format.js";

// TW-1623: Vesus sends real instants; the site showed them in UTC, one day early or late near midnight.
test("a timed start shows the day of the event's own zone", () => {
  const gervasi = { country: "Italy", startDate: "2026-07-31T22:00:00.000Z", endDate: "2027-01-31T22:59:00.000Z" };
  assert.deepEqual(eventDates(gervasi), { startDate: "2026-08-01T00:00:00.000Z", endDate: "2027-01-31T00:00:00.000Z" });
  assert.equal(formatDateRange(eventDates(gervasi).startDate, eventDates(gervasi).endDate, "en"), "Aug 01, 2026 to Jan 31, 2027");
});

test("a timed end near midnight takes the local day, here and in the Americas", () => {
  assert.equal(eventDay("2026-12-17T23:00:00.000Z", eventTimeZone({ country: "Italy" })), "2026-12-18T00:00:00.000Z");
  // 01:59 UTC on 6 Dec is 19:59 on 5 Dec in Mexico City.
  assert.equal(eventDay("2026-12-06T01:59:00.000Z", eventTimeZone({ country: "Mexico" })), "2026-12-05T00:00:00.000Z");
});

test("date-only values and countries without a known zone stay as they were", () => {
  const dateOnly = { country: "Italy", startDate: "2026-10-10T00:00:00.000Z", endDate: "2026-10-12T00:00:00.000Z" };
  assert.deepEqual(eventDates(dateOnly), { startDate: dateOnly.startDate, endDate: dateOnly.endDate });
  assert.equal(eventDay("2026-07-31T22:00:00.000Z", eventTimeZone({ country: "Atlantis" })), "2026-07-31T22:00:00.000Z");
  assert.equal(eventDay("", "Europe/Rome"), "");
  assert.equal(eventDay(undefined, "Europe/Rome"), undefined);
});

test("the map's country object is understood", () => {
  assert.equal(eventTimeZone({ country: { country: "Italy", label: "Italia" } }), "Europe/Rome");
  assert.equal(eventTimeZone({ countryLabel: "Switzerland" }), "Europe/Zurich");
});

test("cards show the local day", () => {
  const card = formatCardDateRange(...Object.values(eventDates({ country: "Italy", startDate: "2026-07-31T22:00:00.000Z", endDate: "2026-07-31T22:00:00.000Z" })), "en");
  assert.equal(card.accessible, "Aug 1, 2026");
});
