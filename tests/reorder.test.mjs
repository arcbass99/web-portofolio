import test from "node:test";
import assert from "node:assert/strict";
import {
  reorderByIds,
  sortByOrder,
  sortProfileHighlights,
} from "../lib/reorder.ts";

test("reorderByIds moves item forward, assigns 1/2/3/4, and returns only changed patches", () => {
  const items = [
    { id: 1, sort_order: 1, title: "A" },
    { id: 2, sort_order: 2, title: "B" },
    { id: 3, sort_order: 3, title: "C" },
    { id: 4, sort_order: 4, title: "D" },
  ];

  const result = reorderByIds(items, 1, 3);
  assert.ok(result);
  assert.deepEqual(
    result.reordered.map((item) => ({ id: item.id, sort_order: item.sort_order })),
    [
      { id: 2, sort_order: 1 },
      { id: 3, sort_order: 2 },
      { id: 1, sort_order: 3 },
      { id: 4, sort_order: 4 },
    ],
  );
  assert.deepEqual(result.patches, [
    { id: 2, sort_order: 1 },
    { id: 3, sort_order: 2 },
    { id: 1, sort_order: 3 },
  ]);
});

test("reorderByIds moves item backward and normalizes duplicate default sort_order values", () => {
  const items = [
    { id: 11, sort_order: 100 },
    { id: 12, sort_order: null },
    { id: 13, sort_order: 100 },
  ];

  const result = reorderByIds(items, 13, 11);
  assert.ok(result);
  assert.deepEqual(
    result.reordered.map((item) => ({ id: item.id, sort_order: item.sort_order })),
    [
      { id: 13, sort_order: 1 },
      { id: 11, sort_order: 2 },
      { id: 12, sort_order: 3 },
    ],
  );
  assert.deepEqual(result.patches, [
    { id: 13, sort_order: 1 },
    { id: 11, sort_order: 2 },
    { id: 12, sort_order: 3 },
  ]);
});

test("reorderByIds returns null for identical ids or unknown ids", () => {
  const items = [
    { id: 1, sort_order: 1 },
    { id: 2, sort_order: 2 },
  ];

  assert.equal(reorderByIds(items, 1, 1), null);
  assert.equal(reorderByIds(items, 99, 1), null);
  assert.equal(reorderByIds(items, 1, 99), null);
});

test("sortByOrder sorts by sort_order with default 100 and respects tieBreaker", () => {
  const items = [
    { id: 1, sort_order: null },
    { id: 3, sort_order: 2 },
    { id: 2, sort_order: 2 },
    { id: 4, sort_order: 100 },
  ];

  assert.deepEqual(
    sortByOrder(items, "asc").map((i) => i.id),
    [2, 3, 1, 4],
  );
  assert.deepEqual(
    sortByOrder(items, "desc").map((i) => i.id),
    [3, 2, 4, 1],
  );
});

test("sortProfileHighlights groups by category order then sort_order then id", () => {
  const highlights = [
    { id: 1, category: "skill", sort_order: 1 },
    { id: 2, category: "leadership", sort_order: 2 },
    { id: 3, category: "education", sort_order: 5 },
    { id: 4, category: "achievement", sort_order: 1 },
    { id: 5, category: "leadership", sort_order: 1 },
  ];

  assert.deepEqual(
    sortProfileHighlights(highlights).map((h) => h.id),
    [3, 4, 5, 2, 1],
  );
});
