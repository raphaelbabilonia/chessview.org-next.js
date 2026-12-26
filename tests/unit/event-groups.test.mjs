import assert from "node:assert/strict";
import test from "node:test";
import { loadEventGroup } from "../../src/lib/event-groups.js";

const events = [
  { _id: "1", country: "Brazil", source: { name: "Confederação Brasileira de Xadrez" } },
  { _id: "2", country: "Italy", source: { name: "Chess-Results" } },
  { _id: "3", country: "Italy", source: { name: "Vesus" } },
];
const api = (calls) => ({
  // Exact names only, as the real API does.
  listEvents: async (filters) => {
    calls.push(filters);
    return { data: events.filter((event) => ("source" in filters ? event.source.name === filters.source : event.country === filters.country)), error: null };
  },
  catalog: async () => ({ data: events, error: null }),
});

test("a source whose name has a dash or accents opens from its address", async () => {
  assert.equal((await loadEventGroup("source", "chess-results", api([]))).data[0]._id, "2");
  assert.equal((await loadEventGroup("source", "confederacao-brasileira-de-xadrez", api([]))).data[0]._id, "1");
});

test("a plain name needs one question, and an unknown one stays empty", async () => {
  const calls = [];
  assert.equal((await loadEventGroup("country", "italy", api(calls))).data.length, 2);
  assert.equal(calls.length, 1);
  assert.deepEqual(await loadEventGroup("source", "nobody", api([])), { data: [], error: null });
});

test("a failure to load is an error, never a missing page", async () => {
  const broken = { ...api([]), catalog: async () => ({ data: [], error: "down" }) };
  assert.equal((await loadEventGroup("source", "chess-results", broken)).error, "down");
});
