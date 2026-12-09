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

export function reorderByIds<T extends SortableRecord>(
  items: readonly T[],
  activeId: number,
  overId: number,
  step = 10,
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
    const nextOrder = item.sort_order ?? step;
    if (previousById.get(item.id) !== nextOrder) {
      patches.push({ id: item.id, sort_order: nextOrder });
    }
  }

  return { reordered, patches };
}
