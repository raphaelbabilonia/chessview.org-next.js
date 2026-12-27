import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { eventSourceCredit } from "../../src/lib/event-title.js";
import { eventSummary, formatTimeControl } from "../../src/lib/format.js";

describe("event source credit", () => {
  const label = "PatternChess Events";
  const source = { name: "Fixture Federation" };
  const url = "https://events.patternchess.com/events/99999900001";
  const link = { label, url };

  it("keeps the original source and credits the calendar once after a merge", () => {
    const event = { source, externalLinks: [null, link, { ...link, url: url + "1" }] };
    assert.equal(eventSourceCredit(event), "Fixture Federation · PatternChess Events");
    assert.equal(eventSourceCredit({ source: { name: label }, externalLinks: [link] }), label);
    assert.equal(eventSourceCredit({ source: { name: label + " API" }, externalLinks: [link] }), label);
    assert.equal(eventSourceCredit({ externalLinks: [link] }), label);
    for (const type of ["source", "external"]) {
      assert.equal(eventSourceCredit({ source, externalLinks: [{ ...link, type }] }), "Fixture Federation · PatternChess Events");
    }
  });

  it("does not promote unrelated links or untrusted labels to credits", () => {
    const externalLinks = [
      { label: "Unreviewed", url },
      { ...link, type: "registration" },
      { label, url: null },
      { label, url: [url] },
      ...["http://events.patternchess.com/events/1", "https://events.patternchess.com.example.org/events/1",
        "https://events.patternchess.com/events/0", url + "?x", url + "#info", url + "/extra",
        url + "a", url + "\n", url + "123456"].map((url) => ({ label, url })),
    ];
    assert.equal(eventSourceCredit({ source, externalLinks }), source.name);
    assert.equal(eventSourceCredit({ source, externalLinks: link }), source.name);
    assert.equal(eventSourceCredit({ source: { name: "Vesus API" } }), "Vesus");
    assert.equal(eventSourceCredit(null), "");
  });
});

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
