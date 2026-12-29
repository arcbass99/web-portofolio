import type { ProfileHighlight, ProfileHighlightCategory } from "../types/content";

export type SortableRecord = {
  id: number;
  sort_order: number | null;
};

export type SortOrderPatch = {
  id: number;
  sort_order: number;
};

export type ReorderResult<T extends SortableRecord> = {
  reordered: T[];
  patches: SortOrderPatch[];
};

export const HIGHLIGHT_CATEGORY_ORDER: readonly ProfileHighlightCategory[] = [
  "education",
  "achievement",
  "leadership",
  "skill",
];

const HIGHLIGHT_CATEGORY_RANK: Record<ProfileHighlightCategory, number> =
  HIGHLIGHT_CATEGORY_ORDER.reduce(
    (acc, category, index) => {
      acc[category] = index + 1;
      return acc;
    },
    {} as Record<ProfileHighlightCategory, number>,
  );

function compareSortOrder<T extends SortableRecord>(
  first: T,
  second: T,
  tieBreaker: "asc" | "desc" = "asc",
): number {
  const firstOrder = first.sort_order ?? 100;
  const secondOrder = second.sort_order ?? 100;

  if (firstOrder !== secondOrder) {
    return firstOrder - secondOrder;
  }

  return tieBreaker === "desc" ? second.id - first.id : first.id - second.id;
}

export function sortByOrder<T extends SortableRecord>(
  items: readonly T[],
  tieBreaker: "asc" | "desc" = "asc",
): T[] {
  return [...items].sort((first, second) =>
    compareSortOrder(first, second, tieBreaker),
  );
}

export function sortProfileHighlights(
  items: readonly ProfileHighlight[],
): ProfileHighlight[] {
  return [...items].sort((first, second) => {
    const firstCategory = HIGHLIGHT_CATEGORY_RANK[first.category] ?? 99;
    const secondCategory = HIGHLIGHT_CATEGORY_RANK[second.category] ?? 99;

    if (firstCategory !== secondCategory) {
      return firstCategory - secondCategory;
    }

    return compareSortOrder(first, second, "asc");
  });
}

export function reorderByIds<T extends SortableRecord>(
  items: readonly T[],
  activeId: number,
  overId: number,
  step = 1,
): ReorderResult<T> | null {
  if (activeId === overId) {
    return null;
  }

  const oldIndex = items.findIndex((item) => item.id === activeId);
  const newIndex = items.findIndex((item) => item.id === overId);

  if (oldIndex === -1 || newIndex === -1) {
    return null;
  }

  const moved = [...items];
  const [draggedItem] = moved.splice(oldIndex, 1);
  moved.splice(newIndex, 0, draggedItem);

  const reordered = moved.map((item, index) => ({
    ...item,
    sort_order: (index + 1) * step,
  }));

  const previousById = new Map(items.map((item) => [item.id, item.sort_order]));
  const patches: SortOrderPatch[] = [];

  for (const item of reordered) {
    const nextOrder = item.sort_order;
    if (previousById.get(item.id) !== nextOrder) {
      patches.push({ id: item.id, sort_order: nextOrder });
    }
  }

  return { reordered, patches };
}
