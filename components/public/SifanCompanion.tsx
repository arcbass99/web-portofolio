"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  Film,
  Home,
  Image as ImageIcon,
  Images,
  Layers,
  MessageCircle,
  RotateCcw,
  User,
  X,
} from "lucide-react";
import { PUBLIC_FOCUS_RING } from "../../lib/constants";
import type { GalleryMediaFilter } from "../../lib/gallery";
import {
  getSessionTotalUserClaps,
  trackOncePerSession,
  type SifanReactDetail,
} from "../../lib/metrics-client";
import {
  isProgrammaticScrolling,
  smoothScrollToId,
} from "../../lib/smoothScroll";
import {
  SECTION_ORDER,
  SIFAN_ANNOYED_LINES,
  SIFAN_COPY_LINES,
  SIFAN_CTA_HOVER_LINES,
  SIFAN_DIZZY_LINES,
  SIFAN_DROP_LINES,
  SIFAN_FAST_SCROLL_LINES,
  SIFAN_PETTING_LINES,
  SIFAN_RETURN_TAB_LINES,
  SIFAN_SPIN_LINES,
  SIFAN_WAKEUP_LINES,
  buildContextualGreeting,
  buildGuideReply,
  buildInspectedElementToast,
  buildInteractionToast,
  buildLandingToast,
  buildSectionToast,
  getWibHour,
  pickFresh,
  resolveSectionMeta,
  type SifanContext,
  type SifanGuideTopic,
  type SifanInspectKind,
  type SifanMood,
  type SifanSectionId,
} from "./sifanData";
import { SifanOrb, type SifanPulseTone } from "./SifanOrb";

const emptySubscribe = () => () => {};
const IDLE_SLEEP_MS = 15_000;

type SifanCompanionProps = {
  context: SifanContext;
};

type DragBounds = {
  top: number;
  left: number;
  right: number;
  bottom: number;
};

function detectActiveSection(): SifanSectionId {
  const docHeight = document.documentElement.scrollHeight;
  const winHeight = window.innerHeight;
  const mid = winHeight * 0.45;

  for (const id of SECTION_ORDER) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= mid && rect.bottom >= mid) {
      return id;
    }
  }

  if (window.scrollY + winHeight >= docHeight - 120) {
    return "contact";
  }

  return "home";
}

function computeDragBounds(): DragBounds {
  const orbSize = window.innerWidth >= 640 ? 52 : 46;
  const margin = 16;
  return {
    left: -Math.max(0, window.innerWidth - orbSize - margin * 2),
    top: -Math.max(0, window.innerHeight - orbSize - margin * 2),
    right: 0,
    bottom: 0,
  };
}

function inspectElementUnderOrb(
  orbEl: Element,
  rootEl: HTMLElement,
): { kind: SifanInspectKind; label?: string } | null {
  const rect = orbEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const stack = document.elementsFromPoint(cx, cy);

  for (const rawEl of stack) {
    if (rootEl.contains(rawEl)) continue;

    if (rawEl.closest("[data-footer-phone]")) {
      return { kind: "phone" };
    }

    const serviceCard = rawEl.closest("#services a");
    if (serviceCard) {
      return {
        kind: "services",
        label: serviceCard.querySelector("h3")?.textContent?.trim(),
      };
    }

    const galleryCard = rawEl.closest("#galeri article, main article");
    if (galleryCard) {
      return {
        kind: "galeri",
        label: galleryCard.querySelector("h3, h4")?.textContent?.trim(),
      };
    }

    const trackCard = rawEl.closest("#track-record [role='button']");
    if (trackCard) {
      return {
        kind: "track-record",
        label: trackCard.querySelector("h3")?.textContent?.trim(),
      };
    }

    if (rawEl.closest("#home img")) {
      return { kind: "hero-photo" };
    }

    if (rawEl.closest("#home h1")) {
      return { kind: "hero-title" };
    }
  }

  return null;
}

export function SifanCompanion({ context }: SifanCompanionProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isStealth, setIsStealth] = useState(false);
  const [mood, setMood] = useState<SifanMood>("idle");
  const [isBlinking, setIsBlinking] = useState(false);
  const [activeSection, setActiveSection] = useState<SifanSectionId>(
    context.page === "galeri" ? "galeri" : "home",
  );
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [tiltDeg, setTiltDeg] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [wobbleTick, setWobbleTick] = useState(0);
  const [pulseTone, setPulseTone] = useState<SifanPulseTone>(null);
  const [panelMessage, setPanelMessage] = useState<string>("");
  const [toastText, setToastText] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<SifanGuideTopic | null>(null);
  const [hasDragged, setHasDragged] = useState(false);
  const [panelPlacement, setPanelPlacement] = useState({
    openBelow: false,
    alignLeft: false,
  });
  const [dragBounds, setDragBounds] = useState<DragBounds>({
    left: -260,
    top: -420,
    right: 0,
    bottom: 0,
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  const isHoveredRef = useRef(isHovered);
  const isStealthRef = useRef(isStealth);
  const lastMessageRef = useRef("");
  const lastToastRef = useRef("");
  const lastSectionRef = useRef<SifanSectionId>(
    context.page === "galeri" ? "galeri" : "home",
  );
  const wasSleepingRef = useRef(false);
  const hiddenAtRef = useRef<number | null>(null);
  const cooldownsRef = useRef<Record<string, number>>({});
  const justDraggedRef = useRef(false);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickTimesRef = useRef<number[]>([]);
  const shakeRef = useRef<{
    lastX: number;
    lastY: number;
    start: number;
    dist: number;
  }>({ lastX: 0, lastY: 0, start: 0, dist: 0 });
  const moodLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tiltTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const landingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollRef = useRef({ y: 0, time: 0 });

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    isStealthRef.current = isStealth;
  }, [isStealth]);

  useEffect(() => {
    lastMessageRef.current = panelMessage;
  }, [panelMessage]);

  const clearTimer = (
    ref: React.MutableRefObject<ReturnType<typeof setTimeout> | null>,
  ) => {
    if (ref.current) {
      clearTimeout(ref.current);
      ref.current = null;
    }
  };

  const canFire = useCallback((key: string, cooldownMs: number) => {
    const now = Date.now();
    const last = cooldownsRef.current[key] ?? 0;
    if (now - last < cooldownMs) return false;
    cooldownsRef.current[key] = now;
    return true;
  }, []);

  const triggerMood = useCallback((nextMood: SifanMood, durationMs: number) => {
    clearTimer(moodLockTimerRef);
    setMood(nextMood);
    moodLockTimerRef.current = setTimeout(() => {
      moodLockTimerRef.current = null;
      setMood(isHoveredRef.current || isOpenRef.current ? "happy" : "idle");
    }, durationMs);
  }, []);

  const triggerPulse = useCallback(
    (tone: Exclude<SifanPulseTone, null>, durationMs: number) => {
      clearTimer(pulseTimerRef);
      setPulseTone(tone);
      pulseTimerRef.current = setTimeout(() => {
        pulseTimerRef.current = null;
        setPulseTone(null);
      }, durationMs);
    },
    [],
  );

  const showLiveMessage = useCallback(
    (
      text: string,
      nextMood: SifanMood,
      durationMs = 3400,
      pulse: SifanPulseTone = null,
      options?: { forceInStealth?: boolean },
    ) => {
      if (isStealthRef.current && !options?.forceInStealth) {
        return;
      }

      triggerMood(nextMood, Math.min(durationMs, 1800));
      if (pulse) {
        triggerPulse(pulse, Math.min(durationMs, 1400));
      }

      if (isOpenRef.current) {
        setPanelMessage(text);
        return;
      }

      clearTimer(toastTimerRef);
      lastToastRef.current = text;
      setToastText(text);
      toastTimerRef.current = setTimeout(() => {
        toastTimerRef.current = null;
        setToastText(null);
      }, durationMs);
    },
    [triggerMood, triggerPulse],
  );

  const resetIdleTimer = useCallback(() => {
    if (isStealthRef.current) return;

    if (wasSleepingRef.current) {
      wasSleepingRef.current = false;
      if (canFire("wakeup", 25_000)) {
        showLiveMessage(
          pickFresh(SIFAN_WAKEUP_LINES, lastToastRef.current),
          "curious",
          3000,
        );
      }
    }

    clearTimer(idleTimerRef);
    idleTimerRef.current = setTimeout(() => {
      if (
        !isOpenRef.current &&
        !isHoveredRef.current &&
        !isStealthRef.current &&
        !moodLockTimerRef.current
      ) {
        wasSleepingRef.current = true;
        setMood("sleepy");
      }
    }, IDLE_SLEEP_MS);
  }, [canFire, showLiveMessage]);

  const syncPanelPlacement = useCallback(() => {
    setPanelPlacement({
      openBelow: y.get() < -window.innerHeight * 0.52,
      alignLeft: x.get() < -window.innerWidth * 0.45,
    });
  }, [x, y]);

  // Arrival toast
  useEffect(() => {
    if (!mounted) return;

    landingTimerRef.current = setTimeout(() => {
      landingTimerRef.current = null;
      if (!isOpenRef.current && !isStealthRef.current && canFire("landing", 60_000)) {
        showLiveMessage(
          buildLandingToast(context, getWibHour()),
          "happy",
          3800,
          "blue",
        );
      }
    }, 1400);

    return () => {
      clearTimer(landingTimerRef);
    };
  }, [mounted, context, canFire, showLiveMessage]);

  // Keep drag bounds inside viewport on mount & resize
  useEffect(() => {
    if (!mounted) return;
    const updateBounds = () => {
      const next = computeDragBounds();
      setDragBounds(next);
      if (x.get() < next.left) x.set(next.left);
      if (y.get() < next.top) y.set(next.top);
      syncPanelPlacement();
    };
    const rafId = window.requestAnimationFrame(updateBounds);
    window.addEventListener("resize", updateBounds);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateBounds);
    };
  }, [mounted, syncPanelPlacement, x, y]);

  // Natural random blinking loop
  useEffect(() => {
    if (!mounted) return;
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    let openTimeout: ReturnType<typeof setTimeout> | null = null;

    const scheduleBlink = () => {
      const delay = 3200 + Math.random() * 2800;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        openTimeout = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 130);
      }, delay);
    };

    scheduleBlink();
    return () => {
      if (blinkTimeout) clearTimeout(blinkTimeout);
      if (openTimeout) clearTimeout(openTimeout);
    };
  }, [mounted]);

  // Gaze tracking, CTA hover, copy, dizzy shake & tab return
  useEffect(() => {
    if (!mounted) return;

    let rafId: number | null = null;
    let pendingPoint: { x: number; y: number; target: HTMLElement | null } | null =
      null;

    const applyGaze = () => {
      rafId = null;
      if (!pendingPoint || !rootRef.current) return;

      const orbEl = rootRef.current.querySelector("[data-sifan-orb]");
      if (!orbEl) return;

      const rect = orbEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = pendingPoint.x - cx;
      const dy = pendingPoint.y - cy;
      const dist = Math.hypot(dx, dy);

      const maxShift = 3.5;
      const ratio = dist > 0 ? Math.min(dist / 180, 1) : 0;
      setEyeOffset({
        x: dist > 0 ? (dx / dist) * maxShift * ratio : 0,
        y: dist > 0 ? (dy / dist) * maxShift * ratio : 0,
      });

      if (
        pendingPoint.target?.closest?.(".btn-google-cta") &&
        !rootRef.current.contains(pendingPoint.target) &&
        !isOpenRef.current &&
        canFire("ctaHover", 22_000)
      ) {
        showLiveMessage(
          pickFresh(SIFAN_CTA_HOVER_LINES, lastToastRef.current),
          "curious",
          3200,
          "blue",
        );
        return;
      }

      if (isHoveredRef.current && !isStealthRef.current) {
        const now = performance.now();
        const shake = shakeRef.current;
        if (now - shake.start > 500) {
          shake.start = now;
          shake.dist = 0;
        } else if (shake.lastX !== 0 || shake.lastY !== 0) {
          shake.dist += Math.hypot(
            pendingPoint.x - shake.lastX,
            pendingPoint.y - shake.lastY,
          );
        }
        shake.lastX = pendingPoint.x;
        shake.lastY = pendingPoint.y;

        if (shake.dist > 260) {
          shake.dist = 0;
          shake.start = now;
          setWobbleTick((t) => t + 1);
          showLiveMessage(
            pickFresh(
              SIFAN_DIZZY_LINES,
              isOpenRef.current ? lastMessageRef.current : lastToastRef.current,
            ),
            "dizzy",
            2800,
          );
          return;
        }
      }

      if (
        !moodLockTimerRef.current &&
        !isHoveredRef.current &&
        !isOpenRef.current &&
        !isStealthRef.current
      ) {
        setMood(dist < 130 ? "curious" : "idle");
      }
    };

    const handlePointer = (
      px: number,
      py: number,
      target: HTMLElement | null = null,
    ) => {
      resetIdleTimer();
      pendingPoint = { x: px, y: py, target };
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyGaze);
      }
    };

    const onMouseMove = (event: MouseEvent) =>
      handlePointer(event.clientX, event.clientY, event.target as HTMLElement | null);

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches[0]) {
        handlePointer(event.touches[0].clientX, event.touches[0].clientY);
      }
    };

    const onCopy = () => {
      resetIdleTimer();
      if (canFire("copy", 15_000)) {
        showLiveMessage(
          pickFresh(SIFAN_COPY_LINES, lastToastRef.current),
          "wink",
          3200,
          "blue",
        );
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
        return;
      }

      const hiddenMs =
        hiddenAtRef.current !== null ? Date.now() - hiddenAtRef.current : 0;
      hiddenAtRef.current = null;
      resetIdleTimer();

      if (hiddenMs >= 8000 && canFire("tabReturn", 30_000)) {
        showLiveMessage(
          pickFresh(SIFAN_RETURN_TAB_LINES, lastToastRef.current),
          "happy",
          3200,
        );
      }
    };

    resetIdleTimer();
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("copy", onCopy);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearTimer(idleTimerRef);
    };
  }, [mounted, canFire, resetIdleTimer, showLiveMessage]);

  // Live scroll awareness (arrival toast & fast-scroll tilt)
  useEffect(() => {
    if (!mounted) return;

    const initRaf = window.requestAnimationFrame(() => {
      lastScrollRef.current = { y: window.scrollY, time: performance.now() };
      const initialSection =
        context.page === "home" ? detectActiveSection() : "galeri";
      lastSectionRef.current = initialSection;
      setActiveSection(initialSection);
    });

    const onScroll = () => {
      resetIdleTimer();
      const now = performance.now();
      const currentY = window.scrollY;
      const dy = currentY - lastScrollRef.current.y;
      const dt = now - lastScrollRef.current.time;
      lastScrollRef.current = { y: currentY, time: now };

      let fastScrolled = false;
      if (
        !isProgrammaticScrolling() &&
        dt > 0 &&
        dt < 100 &&
        Math.abs(dy) / dt > 3.2
      ) {
        fastScrolled = true;
        clearTimer(tiltTimerRef);
        setTiltDeg(dy > 0 ? 7 : -7);
        tiltTimerRef.current = setTimeout(() => {
          tiltTimerRef.current = null;
          setTiltDeg(0);
        }, 650);

        if (canFire("fastScroll", 12_000)) {
          showLiveMessage(
            pickFresh(SIFAN_FAST_SCROLL_LINES, lastToastRef.current),
            "surprised",
            2800,
          );
        } else if (!isStealthRef.current) {
          triggerMood("surprised", 650);
        }
      }

      if (context.page !== "home") return;

      const nextSection = detectActiveSection();
      if (nextSection !== lastSectionRef.current) {
        lastSectionRef.current = nextSection;
        setActiveSection(nextSection);

        if (!fastScrolled && !isProgrammaticScrolling() && !isOpenRef.current) {
          const message = buildSectionToast(nextSection, context);
          if (message && canFire(`section_${nextSection}`, 45_000)) {
            showLiveMessage(message, "curious", 3400);
          }
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mounted, context, canFire, resetIdleTimer, showLiveMessage, triggerMood]);

  // Immediate reactions to user interactions across the page
  useEffect(() => {
    if (!mounted) return;

    const handleSifanEvent = (event: Event) => {
      const detail = (event as CustomEvent<SifanReactDetail>).detail;
      if (!detail) return;
      resetIdleTimer();

      const message = buildInteractionToast(detail);

      if (detail.kind === "clap") {
        if (detail.clapsAdded === 1 || canFire("clapToast", 3000)) {
          showLiveMessage(message, "love", 2800, "rose");
        } else if (!isStealthRef.current) {
          triggerMood("love", 1100);
          triggerPulse("rose", 1100);
        }
        return;
      }

      showLiveMessage(message, "happy", 3000, "blue");
    };

    window.addEventListener("sifan:react", handleSifanEvent);
    return () => window.removeEventListener("sifan:react", handleSifanEvent);
  }, [mounted, canFire, resetIdleTimer, showLiveMessage, triggerMood, triggerPulse]);

  // Gentle petting when hovering steadily over the orb
  useEffect(() => {
    clearTimer(petTimerRef);
    if (!isHovered || isStealth) {
      shakeRef.current = { lastX: 0, lastY: 0, start: 0, dist: 0 };
      return;
    }

    petTimerRef.current = setTimeout(() => {
      if (canFire("petting", 18_000)) {
        showLiveMessage(
          pickFresh(
            SIFAN_PETTING_LINES,
            isOpenRef.current ? lastMessageRef.current : lastToastRef.current,
          ),
          "love",
          2800,
          "rose",
        );
      } else {
        triggerMood("love", 1500);
        triggerPulse("rose", 1200);
      }
    }, 1500);

    return () => clearTimer(petTimerRef);
  }, [isHovered, isStealth, canFire, showLiveMessage, triggerMood, triggerPulse]);

  const openPanel = useCallback(() => {
    if (isStealthRef.current) {
      setIsStealth(false);
    }
    clearTimer(toastTimerRef);
    setToastText(null);
    syncPanelPlacement();
    setActiveTopic(null);
    setPanelMessage(
      buildContextualGreeting(
        context,
        activeSection,
        getSessionTotalUserClaps(),
        undefined,
        lastMessageRef.current,
      ),
    );
    setIsOpen(true);
    setMood("happy");
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
  }, [activeSection, context, syncPanelPlacement]);

  // Power-user "/" keyboard shortcut to summon/toggle Sifan
  useEffect(() => {
    if (!mounted) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      if (isOpenRef.current) {
        setIsOpen(false);
        setMood("idle");
      } else {
        openPanel();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, openPanel]);

  // Close panel on Escape or outside click
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setMood("idle");
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setMood("idle");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      clearTimer(clickTimerRef);
      clearTimer(moodLockTimerRef);
      clearTimer(pulseTimerRef);
      clearTimer(tiltTimerRef);
      clearTimer(idleTimerRef);
      clearTimer(petTimerRef);
      clearTimer(toastTimerRef);
      clearTimer(landingTimerRef);
    };
  }, []);

  if (!mounted) return null;

  const sectionMeta = resolveSectionMeta(activeSection);

  const handleOrbClick = () => {
    if (justDraggedRef.current) return;
    resetIdleTimer();

    if (isStealthRef.current) {
      openPanel();
      return;
    }

    const now = Date.now();
    const recent = [...clickTimesRef.current.filter((t) => now - t < 1500), now];
    clickTimesRef.current = recent;

    if (recent.length >= 4) {
      clickTimesRef.current = [];
      clearTimer(clickTimerRef);
      setWobbleTick((t) => t + 1);
      showLiveMessage(
        pickFresh(
          SIFAN_ANNOYED_LINES,
          isOpenRef.current ? lastMessageRef.current : lastToastRef.current,
        ),
        "annoyed",
        2400,
        "amber",
      );
      return;
    }

    clearTimer(clickTimerRef);
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      if (isOpenRef.current) {
        setIsOpen(false);
        setMood(isHoveredRef.current ? "happy" : "idle");
        return;
      }
      openPanel();
    }, 200);
  };

  const handleOrbDoubleClick = () => {
    clearTimer(clickTimerRef);
    resetIdleTimer();
    setSpinCount((c) => c + 1);
    showLiveMessage(
      pickFresh(
        SIFAN_SPIN_LINES,
        isOpenRef.current ? lastMessageRef.current : lastToastRef.current,
      ),
      "wink",
      2200,
      "blue",
    );
  };

  const handleOrbContextMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    clearTimer(clickTimerRef);

    if (isStealthRef.current) {
      setIsStealth(false);
      showLiveMessage("Mode aktif kembali.", "happy", 2000, "blue", {
        forceInStealth: true,
      });
      return;
    }

    setIsOpen(false);
    setIsStealth(true);
    clearTimer(idleTimerRef);
    showLiveMessage(
      "Mode hening aktif. Klik orb untuk mengaktifkan kembali.",
      "sleepy",
      2200,
      null,
      { forceInStealth: true },
    );
  };

  const handleResetPosition = () => {
    animate(x, 0, { type: "spring", stiffness: 360, damping: 28 });
    animate(y, 0, { type: "spring", stiffness: 360, damping: 28 });
    setHasDragged(false);
    setPanelPlacement({ openBelow: false, alignLeft: false });
    triggerMood("happy", 900);
  };

  const handleGuideTopic = (topic: SifanGuideTopic) => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    const reply = buildGuideReply(topic, context, lastMessageRef.current);
    setActiveTopic(topic);
    setPanelMessage(reply.text);
    triggerMood(reply.mood, 1100);
    triggerPulse(reply.mood === "love" ? "rose" : "blue", 850);

    if (reply.targetId) {
      smoothScrollToId(reply.targetId);
    }
  };

  const handleGalleryFilter = (filter: GalleryMediaFilter) => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    window.dispatchEvent(
      new CustomEvent<GalleryMediaFilter>("sifan:galeri-filter", {
        detail: filter,
      }),
    );
    const messages: Record<GalleryMediaFilter, string> = {
      all: "Seluruh arsip galeri ditampilkan kembali.",
      image: "Filter aktif: menampilkan foto saja.",
      video: "Filter aktif: menampilkan video saja.",
    };
    setPanelMessage(messages[filter]);
    triggerMood("happy", 900);
    triggerPulse("blue", 800);
  };

  const handleGoHome = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    setIsOpen(false);
    router.push("/");
  };

  const actionChipClass = `flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1b1e23] px-2.5 py-1.5 type-caption font-body font-medium text-white/85 transition-colors hover:border-white/22 hover:bg-[#23272e] hover:text-white cursor-pointer ${PUBLIC_FOCUS_RING}`;

  return (
    <motion.div
      ref={rootRef}
      drag
      dragConstraints={dragBounds}
      dragElastic={0.08}
      dragMomentum={false}
      onDragStart={() => {
        justDraggedRef.current = true;
        clearTimer(toastTimerRef);
        setToastText(null);
        setMood("surprised");
      }}
      onDragEnd={() => {
        const moved = Math.hypot(x.get(), y.get()) > 8;
        setHasDragged(moved);
        syncPanelPlacement();
        window.setTimeout(() => {
          justDraggedRef.current = false;
        }, 120);

        if (!moved) {
          setMood("idle");
          return;
        }

        const orbEl = rootRef.current?.querySelector("[data-sifan-orb]");
        const inspected =
          orbEl && rootRef.current
            ? inspectElementUnderOrb(orbEl, rootRef.current)
            : null;

        if (inspected) {
          showLiveMessage(
            buildInspectedElementToast(inspected.kind, inspected.label),
            "curious",
            3800,
            "blue",
          );
          return;
        }

        if (canFire("dragDrop", 12_000)) {
          showLiveMessage(
            pickFresh(SIFAN_DROP_LINES, lastToastRef.current),
            "happy",
            2600,
          );
        } else {
          setMood("idle");
        }
      }}
      whileDrag={{ scale: 1.06 }}
      style={{
        x,
        y,
        position: "fixed",
        right: "16px",
        bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
      }}
      className={`z-40 flex select-none touch-none ${
        panelPlacement.openBelow ? "flex-col-reverse" : "flex-col"
      } ${panelPlacement.alignLeft ? "items-start" : "items-end"}`}
    >
      {/* Ambient Solid Micro-Toast */}
      <AnimatePresence>
        {!isOpen && toastText && (
          <motion.button
            key={toastText}
            type="button"
            onClick={openPanel}
            initial={{
              opacity: 0,
              y: panelPlacement.openBelow ? -6 : 6,
              scale: 0.96,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: panelPlacement.openBelow ? -4 : 4,
              scale: 0.97,
            }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`solid-frost ${
              panelPlacement.openBelow ? "mt-2" : "mb-2"
            } w-max max-w-[min(238px,calc(100vw-2rem))] sm:max-w-[260px] rounded-2xl border border-white/12 bg-[#141619] px-3 py-2 text-left text-white shadow-[0_14px_36px_rgba(0,0,0,0.85)] cursor-pointer hover:border-white/22 transition-colors ${PUBLIC_FOCUS_RING}`}
          >
            <span className="block type-caption font-body leading-snug text-white/90">
              {toastText}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Solid Compact Popover Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Panduan cepat Sifan"
            initial={{
              opacity: 0,
              y: panelPlacement.openBelow ? -8 : 8,
              scale: 0.96,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: panelPlacement.openBelow ? -6 : 6,
              scale: 0.96,
            }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`solid-frost ${
              panelPlacement.openBelow ? "mt-2.5" : "mb-2.5"
            } w-[min(256px,calc(100vw-2rem))] sm:w-[272px] rounded-2xl border border-white/12 bg-[#141619] p-3 text-white shadow-[0_20px_50px_rgba(0,0,0,0.88)]`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="min-w-0">
                <span className="block truncate type-micro font-body font-medium uppercase tracking-wider text-white/65">
                  Sifan · {sectionMeta.label}
                </span>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                {hasDragged && (
                  <button
                    type="button"
                    onClick={handleResetPosition}
                    aria-label="Kembalikan posisi Sifan"
                    title="Reset posisi"
                    className={`rounded-full p-1 text-white/45 hover:bg-white/10 hover:text-white transition-colors cursor-pointer ${PUBLIC_FOCUS_RING}`}
                  >
                    <RotateCcw size={12} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setMood("idle");
                  }}
                  aria-label="Tutup panduan Sifan"
                  className={`rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white transition-colors cursor-pointer ${PUBLIC_FOCUS_RING}`}
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Dynamic Conversational Message */}
            <div className="min-h-[36px] mb-2.5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={panelMessage}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.14 }}
                  className="type-body-sm font-body leading-snug text-white/90"
                >
                  {panelMessage}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Compact Actions */}
            {context.page === "home" ? (
              <>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("profile")}
                    className={actionChipClass}
                  >
                    <User size={13} className="text-cyan-300 shrink-0" />
                    <span>Profil</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("gallery")}
                    className={actionChipClass}
                  >
                    <Images size={13} className="text-violet-300 shrink-0" />
                    <span>Galeri</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("services")}
                    className={actionChipClass}
                  >
                    <Briefcase size={13} className="text-emerald-300 shrink-0" />
                    <span>Layanan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("contact")}
                    className={actionChipClass}
                  >
                    <ArrowDownRight size={13} className="text-blue-300 shrink-0" />
                    <span>Kontak</span>
                  </button>
                </div>

                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("chat")}
                    className={`${actionChipClass} flex-1 justify-center border-white/15 bg-white/[0.06] text-white/90`}
                  >
                    <MessageCircle size={13} className="text-blue-300 shrink-0" />
                    <span>Info Lainnya</span>
                  </button>
                  {activeTopic === "gallery" && (
                    <Link
                      href="/galeri"
                      onClick={() => setIsOpen(false)}
                      className={`${actionChipClass} shrink-0 border-blue-400/30 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25`}
                    >
                      <span>Arsip</span>
                      <ArrowUpRight size={12} />
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGalleryFilter("all")}
                    className={actionChipClass}
                  >
                    <Layers size={13} className="text-blue-300 shrink-0" />
                    <span>Semua</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGalleryFilter("image")}
                    className={actionChipClass}
                  >
                    <ImageIcon size={13} className="text-cyan-300 shrink-0" />
                    <span>Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGalleryFilter("video")}
                    className={actionChipClass}
                  >
                    <Film size={13} className="text-violet-300 shrink-0" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className={actionChipClass}
                  >
                    <Home size={13} className="text-white/75 shrink-0" />
                    <span>Beranda</span>
                  </button>
                </div>

                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGuideTopic("chat")}
                    className={`${actionChipClass} w-full justify-center border-white/15 bg-white/[0.06] text-white/90`}
                  >
                    <MessageCircle size={13} className="text-blue-300 shrink-0" />
                    <span>Info Lainnya</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breathing Solid Orb Trigger */}
      <motion.div
        key={wobbleTick}
        animate={wobbleTick > 0 ? { x: [0, -3, 3, -2, 0] } : undefined}
        transition={{ duration: 0.35 }}
      >
        <motion.button
          type="button"
          data-sifan-orb="true"
          aria-expanded={isOpen}
          aria-label={
            isStealth
              ? "Aktifkan kembali Sifan"
              : isOpen
                ? "Tutup panduan Sifan"
                : "Buka panduan Sifan (pintasan: /)"
          }
          title={
            isStealth
              ? "Klik untuk mengaktifkan kembali"
              : "Klik: panduan · Geser ke kartu: inspeksi · Klik kanan: mode hening · Tombol /"
          }
          onClick={handleOrbClick}
          onDoubleClick={handleOrbDoubleClick}
          onContextMenu={handleOrbContextMenu}
          onMouseEnter={() => {
            setIsHovered(true);
            resetIdleTimer();
            if (!isStealthRef.current && !moodLockTimerRef.current) {
              setMood("happy");
            }
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            if (!moodLockTimerRef.current && !isOpenRef.current) {
              setMood("idle");
            }
          }}
          animate={{
            y: isStealth ? 0 : mood === "sleepy" ? [0, -2, 0] : [0, -4, 0],
          }}
          transition={{
            duration: mood === "sleepy" ? 4.8 : 3.4,
            repeat: isStealth ? 0 : Infinity,
            ease: "easeInOut",
          }}
          whileTap={{ scale: 0.92 }}
          className={`group relative rounded-full cursor-grab active:cursor-grabbing transition-[opacity,transform] duration-300 ease-out ${
            isStealth ? "opacity-35 scale-[0.82]" : "opacity-100 scale-100"
          } ${PUBLIC_FOCUS_RING}`}
        >
          <SifanOrb
            mood={mood}
            isBlinking={isBlinking}
            isActive={isHovered || isOpen}
            sectionMeta={sectionMeta}
            eyeOffset={eyeOffset}
            tiltDeg={tiltDeg}
            spinCount={spinCount}
            pulseTone={pulseTone}
          />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
