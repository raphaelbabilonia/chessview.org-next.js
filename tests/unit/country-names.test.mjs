import assert from "node:assert/strict";
import test from "node:test";
import { formatCountryName, inCountry, sourceCountryName } from "../../src/lib/country-names.js";
import { cleanEventTitle, displaySourceName } from "../../src/lib/event-title.js";

test("every country is named in the reader's language", () => {
  const italian = { Greece: "Grecia", Germany: "Germania", Czechia: "Cechia", "Czech Republic": "Cechia", Turkey: "Turchia", England: "Inghilterra", "Bosnia and Herzegovina": "Bosnia ed Erzegovina", "Chinese Taipei": "Taipei Cinese", "United States": "Stati Uniti", Netherlands: "Paesi Bassi", Russia: "Russia", Serbia: "Serbia", Vietnam: "Vietnam" };
  for (const [name, label] of Object.entries(italian)) assert.equal(formatCountryName(name, "it"), label);
  assert.equal(formatCountryName("Germany", "es"), "Alemania");
  assert.equal(formatCountryName("Germany", "en"), "Germany");
});

test("an unknown or empty country stays as the source wrote it", () => {
  assert.equal(formatCountryName("Atlantis", "it"), "Atlantis");
  assert.equal(formatCountryName("", "it"), "");
  assert.equal(formatCountryName(undefined, "it"), undefined);
});

test("a country typed in the reader's language finds its tournaments", () => {
  assert.equal(sourceCountryName("Italia", "it"), "Italy");
  assert.equal(sourceCountryName("germania", "it"), "Germany");
  assert.equal(sourceCountryName("Alemania", "es"), "Germany");
  assert.equal(sourceCountryName("Turchia", "it"), "Turkey");
  assert.equal(sourceCountryName("Inghilterra", "it"), "England");
  assert.equal(sourceCountryName("espana", "es"), "Spain");
  for (const typed of ["Germany", "Milano", "Ital", ""]) assert.equal(sourceCountryName(typed, "it"), typed);
});

test("the country page heading reads naturally", () => {
  assert.equal(inCountry("Netherlands", "en"), "in the Netherlands");
  assert.equal(inCountry("Netherlands", "it"), "nei Paesi Bassi");
  assert.equal(inCountry("Italy", "it"), "in Italia");
  assert.equal(inCountry("Italy", "es"), "en Italia");
});

test("a feed is shown by the name readers know", () => {
  assert.equal(displaySourceName("Vesus API"), "Vesus");
  assert.equal(displaySourceName("Chess-Results"), "Chess-Results");
});

test("titles lose escaped entities and decoration, never words", () => {
  assert.equal(cleanEventTitle("Hull &amp; East Riding Rapid Play 2027: U1900"), "Hull & East Riding Rapid Play 2027: U1900");
  assert.equal(cleanEventTitle("▀▄▀▄▀▄SIRIUS Open by A.C.C.▄▀▄▀"), "SIRIUS Open by A.C.C.");
  assert.equal(cleanEventTitle("Hotel Kager**** 2027 - OPEN"), "Hotel Kager**** 2027 - OPEN");
  assert.equal(cleanEventTitle("▀▄"), "▀▄");
});
