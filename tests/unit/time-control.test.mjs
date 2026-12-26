import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatTimeControl } from "../../src/lib/format.js";

describe("time control names", () => {
  it("shows every source's word in the reader's language", () => {
    assert.equal(formatTimeControl("Normaalschaak", "it"), "Classico");
    assert.equal(formatTimeControl("Rapidschaak", "es"), "Rápido");
    assert.equal(formatTimeControl("Snelschaak", "en"), "Blitz");
    assert.equal(formatTimeControl("classical", "it"), formatTimeControl("standard", "it"));
    assert.equal(formatTimeControl("mixed", "it"), "Cadenze miste");
  });

  it("keeps a word nobody knows, and says so when there is none", () => {
    assert.equal(formatTimeControl("Chess960", "it"), "Chess960");
    assert.equal(formatTimeControl("", "it", "Cadenza da definire"), "Cadenza da definire");
  });
});
