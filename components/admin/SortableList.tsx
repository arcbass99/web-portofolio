"use client";

import type { ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableAttributes,
  type DraggableSyntheticListeners,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

export type DragHandleBinding = {
  setActivatorNodeRef: (element: HTMLElement | null) => void;
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
};

type SortableGridProps = {
  id: string;
  items: number[];
  disabled?: boolean;
  className?: string;
  onReorder: (activeId: number, overId: number) => void;
  children: ReactNode;
};

export function SortableGrid({
  id,
  items,
  disabled = false,
  className,
  onReorder,
  children,
}: SortableGridProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (disabled) return;

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = Number(active.id);
    const overId = Number(over.id);
    if (Number.isFinite(activeId) && Number.isFinite(overId)) {
      onReorder(activeId, overId);
    }
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <div className={className}>{children}</div>
      </SortableContext>
    </DndContext>
  );
}

type SortableItemProps = {
  id: number;
  disabled?: boolean;
  as?: "div" | "article";
  className?: string;
  draggingClassName?: string;
  children: (handle: {
    dragHandleProps: DragHandleBinding;
    isDragging: boolean;
  }) => ReactNode;
};

export function SortableItem({
  id,
  disabled = false,
  as = "div",
  className = "",
  draggingClassName = "z-20 opacity-90 ring-2 ring-blue-400/50 shadow-2xl",
  children,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const Component = as;
  const mergedClassName = isDragging
    ? `${className} ${draggingClassName}`.trim()
    : className;

  return (
    <Component
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={mergedClassName}
    >
      {children({
        isDragging,
        dragHandleProps: {
          setActivatorNodeRef,
          attributes,
          listeners,
        },
      })}
    </Component>
  );
}

type DragHandleProps = {
  dragHandleProps: DragHandleBinding;
  disabled?: boolean;
  label: string;
  focusRing: string;
  size?: "sm" | "md";
};

export function DragHandle({
  dragHandleProps,
  disabled = false,
  label,
  focusRing,
  size = "md",
}: DragHandleProps) {
  const { setActivatorNodeRef, attributes, listeners } = dragHandleProps;
  const paddingClass = size === "sm" ? "p-1" : "p-1.5";
  const iconSize = size === "sm" ? 12 : 14;

  return (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-label={label}
      title="Tarik untuk mengubah urutan"
      className={`touch-none cursor-grab active:cursor-grabbing rounded-lg text-white/35 hover:text-white/80 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30 transition-colors shrink-0 ${paddingClass} ${focusRing}`}
    >
      <GripVertical size={iconSize} />
    </button>
  );
}
