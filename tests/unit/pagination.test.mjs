import assert from "node:assert/strict";
import test from "node:test";
import { getPageItems, paginate } from "../../src/lib/pagination.js";

const list = Array.from({ length: 65 }, (_, index) => index);

test("a long list is split, and a page past the end or not a number still shows tournaments", () => {
  assert.deepEqual(paginate(list, "3", 30), { items: [60, 61, 62, 63, 64], meta: { page: 3, pages: 3, hasPrev: true, hasNext: false } });
  assert.equal(paginate(list, "99", 30).meta.page, 3);
  for (const value of [undefined, "", "abc", "-2", "0"]) assert.equal(paginate(list, value, 30).items[0], 0);
  assert.equal(paginate([], "2", 30).meta.pages, 1);
});

test("page buttons keep the ends and the neighbours", () => {
  assert.deepEqual(getPageItems(10, 20), [1, "ellipsis-9", 9, 10, 11, "ellipsis-20", 20]);
});
