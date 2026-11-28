import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { eventSummary, formatTimeControl } from "../../src/lib/format.js";

// JsonLd.js is JSX, so test its escaping rule from the source text.
const jsonLdSource = (await import("node:fs")).readFileSync(new URL("../../src/components/JsonLd.js", import.meta.url), "utf8");

const houston = {
  title: "DECEMBER TUE NITE SWISS 2026",
  city: "Houston",
  country: "United States",
  startDate: "2026-12-01T00:00:00.000Z",
  endDate: "2026-12-22T00:00:00.000Z",
  timeControl: "standard",
};

describe("event search description", () => {
  it("states kind, place, dates and time control instead of only the city", () => {
    const text = eventSummary(houston, "en");
    assert.match(text, /^Chess tournament · Houston, United States · Dec 01, 2026 to Dec 22, 2026 · Classical\./);
    assert.ok(text.length <= 155, text);
    assert.notEqual(text, "in Houston");
  });

  it("is written in the page's language", () => {
    assert.match(eventSummary(houston, "it"), /^Torneo di scacchi · Houston, Stati Uniti · .* · Classico\./);
    assert.match(eventSummary(houston, "es"), /^Torneo de ajedrez · Houston, Estados Unidos · .* · Clásico\./);
  });

  it("leaves out what the source did not give and never repeats a place", () => {
    assert.equal(eventSummary({ city: "Singapore", country: "Singapore" }, "en"), "Chess tournament · Singapore. Dates, venue and official links on ChessView.");
    assert.equal(eventSummary({}, "en"), "Chess tournament. Dates, venue and official links on ChessView.");
  });

  it("stays within the length search engines show", () => {
    const long = { ...houston, city: "A very long city name ".repeat(8).trim() };
    assert.ok(eventSummary(long, "en").length <= 155);
    assert.ok(eventSummary(long, "en", { maxLength: 320 }).length <= 320);
  });
});

describe("time control labels", () => {
  it("labels every value the sources send", () => {
    assert.equal(formatTimeControl("mixed", "en"), "Mixed time controls");
    assert.equal(formatTimeControl("classical", "it"), "Classico");
    assert.equal(formatTimeControl("Rapid", "es"), "Rápido");
    assert.equal(formatTimeControl("", "en", "TBA"), "TBA");
  });
});

describe("structured data tag", () => {
  it("is a plain script tag rendered in the HTML, with < escaped", () => {
    assert.doesNotMatch(jsonLdSource, /from "next\/script"/);
    assert.match(jsonLdSource, /<script id=\{id\} type="application\/ld\+json"/);
    assert.match(jsonLdSource, /replace\(\/<\/g, "\\\\u003c"\)/);
  });
});
