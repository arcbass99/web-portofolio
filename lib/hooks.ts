"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioItem } from "../types/content";
import { notifySifan, trackOncePerSession } from "./metrics-client";

type BodyScrollLockOptions = {
  onEscape?: () => void;
  compensateNavbar?: boolean;
};

export function useBodyScrollLock(
  locked: boolean,
  options: BodyScrollLockOptions = {},
): void {
  const { onEscape, compensateNavbar = false } = options;
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!locked) return undefined;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const navbar = compensateNavbar ? document.querySelector("nav") : null;
    const prevNavPaddingRight = navbar ? navbar.style.paddingRight : "";

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";

    if (compensateNavbar && scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      if (navbar) {
        const computedPr = window.getComputedStyle(navbar).paddingRight;
        navbar.style.paddingRight = `calc(${computedPr} + ${scrollbarWidth}px)`;
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onEscapeRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      if (navbar) {
        navbar.style.paddingRight = prevNavPaddingRight;
      }
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [locked, compensateNavbar]);
}

const PROTECTED_MEDIA_TAGS = new Set(["IMG", "VIDEO", "CANVAS", "IFRAME"]);

export function useMediaProtection(): void {
  useEffect(() => {
    const prevent = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target && PROTECTED_MEDIA_TAGS.has(target.tagName)) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", prevent);
    document.addEventListener("dragstart", prevent);
    return () => {
      document.removeEventListener("contextmenu", prevent);
      document.removeEventListener("dragstart", prevent);
    };
  }, []);
}

export function useGalleryInteraction(initialClaps: Record<string, number>) {
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [clapsMap, setClapsMap] =
    useState<Record<string, number>>(initialClaps);

  const handleClapCountChange = useCallback(
    (itemId: number, newCount: number) => {
      setClapsMap((prev) => ({
        ...prev,
        [String(itemId)]: newCount,
      }));
    },
    [],
  );

  const openDetail = useCallback((item: PortfolioItem) => {
    setSelectedItem(item);
    trackOncePerSession(`item_view_${item.id}`, {
      type: "item_view",
      itemId: item.id,
    });
    notifySifan({
      kind: "modal_open",
      label: item.title || undefined,
    });
  }, []);

  return {
    selectedItem,
    setSelectedItem,
    clapsMap,
    handleClapCountChange,
    openDetail,
  };
}
