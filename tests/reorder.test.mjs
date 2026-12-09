import test from "node:test";
import assert from "node:assert/strict";
import { reorderByIds } from "../lib/reorder.ts";

test("reorderByIds moves item forward, assigns 10/20/30, and returns only changed patches", () => {
  const items = [
    { id: 1, sort_order: 10, title: "A" },
    { id: 2, sort_order: 20, title: "B" },
    { id: 3, sort_order: 30, title: "C" },
    { id: 4, sort_order: 40, title: "D" },
  ];

  const result = reorderByIds(items, 1, 3);
  assert.ok(result);
  assert.deepEqual(
    result.reordered.map((item) => ({ id: item.id, sort_order: item.sort_order })),
    [
      { id: 2, sort_order: 10 },
      { id: 3, sort_order: 20 },
      { id: 1, sort_order: 30 },
      { id: 4, sort_order: 40 },
    ],
  );
  assert.deepEqual(result.patches, [
    { id: 2, sort_order: 10 },
    { id: 3, sort_order: 20 },
    { id: 1, sort_order: 30 },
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
      { id: 13, sort_order: 10 },
      { id: 11, sort_order: 20 },
      { id: 12, sort_order: 30 },
    ],
  );
  assert.deepEqual(result.patches, [
    { id: 13, sort_order: 10 },
    { id: 11, sort_order: 20 },
    { id: 12, sort_order: 30 },
  ]);
});

test("reorderByIds returns null for identical ids or unknown ids", () => {
  const items = [
    { id: 1, sort_order: 10 },
    { id: 2, sort_order: 20 },
  ];

  assert.equal(reorderByIds(items, 1, 1), null);
  assert.equal(reorderByIds(items, 99, 1), null);
  assert.equal(reorderByIds(items, 1, 99), null);
});
