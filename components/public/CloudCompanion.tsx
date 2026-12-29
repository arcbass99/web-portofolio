"use client";

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { animate, motion, AnimatePresence, useMotionValue } from "framer-motion";
import { X, CornerDownRight, RotateCcw } from "lucide-react";

const emptySubscribe = () => () => {};
import { PUBLIC_FOCUS_RING } from "../../lib/constants";
import {
  isProgrammaticScrolling,
  smoothScrollTo,
  smoothScrollToId,
} from "../../lib/smoothScroll";
import {
  getSessionTotalUserClaps,
  trackOncePerSession,
  type SifanReactDetail,
} from "../../lib/metrics-client";
import type { GalleryMediaFilter } from "../../lib/gallery";
import {
  SIFAN_ANGRY_LINES,
  SIFAN_CLICK_DIALOGUES,
  SIFAN_DIZZY_LINES,
  SIFAN_IDLE_ACTIONS,
  SIFAN_LANDING_LINES,
  SIFAN_PETTING_LINES,
  SIFAN_WAKEUP_LINES,
  SECTION_COMMENTS,
  buildSurpriseReply,
  buildTourReply,
  buildTreatReaction,
  getCandyProgressPercent,
  getCandyTier,
  getGreeting,
  pick,
  type CloudMood,
  type Reaction,
  type SifanContext,
  type SifanTourTopic,
} from "./sifanData";
import { SifanSvg } from "./SifanSvg";

const TREAT_STORAGE_KEY = "imnafis_sifan_treats_v1";

const subscribeTreats = (callback: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key === TREAT_STORAGE_KEY || event.key === null) callback();
  };
  window.addEventListener("sifan:treats-sync", callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("sifan:treats-sync", callback);
    window.removeEventListener("storage", onStorage);
  };
};

const getStoredTreats = (): number => {
  if (typeof window === "undefined") return 0;
  try {
    const val = Number(window.localStorage.getItem(TREAT_STORAGE_KEY) ?? 0);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
};

const incrementStoredTreats = (): number => {
  const next = getStoredTreats() + 1;
  try {
    window.localStorage.setItem(TREAT_STORAGE_KEY, String(next));
    window.dispatchEvent(new Event("sifan:treats-sync"));
  } catch {
    // Ignore storage restrictions
  }
  return next;
};

const resetStoredTreats = () => {
  try {
    window.localStorage.removeItem(TREAT_STORAGE_KEY);
    window.dispatchEvent(new Event("sifan:treats-sync"));
  } catch {
    // Ignore storage restrictions
  }
};

const SECTION_LABELS: Record<string, string> = {
  home: "Beranda",
  "track-record": "Perjalanan",
  galeri: "Galeri",
  services: "Layanan",
  contact: "Kontak",
};

type CloudCompanionProps = {
  context?: SifanContext;
};

type Particle = {
  id: number;
  kind: "heart" | "sparkle" | "star" | "candy";
  x: number;
  delay: number;
};

export function CloudCompanion({
  context = { page: "home" },
}: CloudCompanionProps) {
  const router = useRouter();
  const cloudRef = useRef<HTMLDivElement>(null);

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const treatCount = useSyncExternalStore(
    subscribeTreats,
    getStoredTreats,
    () => 0,
  );
  const [mood, setMood] = useState<CloudMood>("normal");
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isDraggedAway, setIsDraggedAway] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [faceOffset, setFaceOffset] = useState({ x: 0, y: 0 });
  const [isClose, setIsClose] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [activeSectionLabel, setActiveSectionLabel] = useState(
    context.page === "galeri" ? "Arsip Galeri" : "Beranda",
  );

  const moodRef = useRef<CloudMood>("normal");
  const lockedRef = useRef(false);
  const hoveredRef = useRef(false);
  const tourOpenRef = useRef(false);
  const speechRef = useRef<string | null>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickDebounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transientTimers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const particleSeq = useRef(0);
  const interactionCountRef = useRef(0);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      transientTimers.current.delete(id);
      fn();
    }, ms);
    transientTimers.current.add(id);
  }, []);

  const lastMouse = useRef({ x: 0, y: 0, time: 0 });
  const shake = useRef({ dxSign: 0, dySign: 0, reversals: [] as number[] });
  const clickTimes = useRef<number[]>([]);
  const hoverStart = useRef(0);
  const pettedThisHover = useRef(false);
  const justDragged = useRef(false);
  const lastSection = useRef("home");
  const cursorLeftWindow = useRef(false);
  const throttle = useRef<Record<string, number>>({});
  const lastScroll = useRef({ y: 0, time: 0 });

  const applyMood = useCallback((m: CloudMood) => {
    moodRef.current = m;
    setMood(m);
  }, []);

  const updateSpeech = useCallback((next: string | null) => {
    speechRef.current = next;
    setSpeech(next);
  }, []);

  const spawnParticles = useCallback(
    (kind: Particle["kind"] | Particle["kind"][], count = 3) => {
      const kinds = Array.isArray(kind) ? kind : [kind];
      const batch: Particle[] = Array.from({ length: count }, (_, idx) => ({
        id: ++particleSeq.current,
        kind: kinds[idx % kinds.length],
        x: (idx - (count - 1) / 2) * 16 + (Math.random() * 6 - 3),
        delay: idx * 0.06,
      }));
      setParticles((prev) => [...prev.slice(-10), ...batch]);
      scheduleTimer(() => {
        const ids = new Set(batch.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1300);
    },
    [scheduleTimer],
  );

  const canFire = (key: string, cooldown: number) => {
    const now = Date.now();
    if (now - (throttle.current[key] ?? 0) < cooldown) return false;
    throttle.current[key] = now;
    return true;
  };

  /** Plays a locked reaction (mood + optional speech), then returns cleanly. */
  const react = useCallback(
    (r: Reaction, next?: Reaction) => {
      const play = (current: Reaction, queued?: Reaction) => {
        if (reactionTimer.current) clearTimeout(reactionTimer.current);
        lockedRef.current = true;
        applyMood(current.mood);
        updateSpeech(current.text);

        if (current.mood === "love") spawnParticles("heart", 3);
        else if (
          current.mood === "wheee" ||
          current.mood === "excited" ||
          current.mood === "cool"
        )
          spawnParticles("sparkle", 3);
        else if (current.mood === "dizzy") spawnParticles("star", 2);

        reactionTimer.current = setTimeout(() => {
          lockedRef.current = false;
          if (!tourOpenRef.current) {
            updateSpeech(null);
          }
          applyMood(hoveredRef.current ? "happy" : "normal");
          if (queued) play(queued);
        }, current.duration ?? 3800);
      };

      play(r, next);
    },
    [applyMood, spawnParticles, updateSpeech],
  );

  useEffect(() => {
    hoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    tourOpenRef.current = isTourOpen;
  }, [isTourOpen]);

  // Mount contextual time-based greeting
  useEffect(() => {
    const t = setTimeout(
      () =>
        react({
          text: getGreeting(context.page, getStoredTreats()),
          mood: "happy",
          duration: 3800,
        }),
      900,
    );
    const timers = transientTimers.current;
    return () => {
      clearTimeout(t);
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      if (clickDebounceTimer.current) clearTimeout(clickDebounceTimer.current);
      for (const id of timers) clearTimeout(id);
      timers.clear();
    };
  }, [react, context.page]);

  // Close tour panel on Escape or outside pointer tap
  useEffect(() => {
    if (!isTourOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTourOpen(false);
        updateSpeech(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        cloudRef.current &&
        !cloudRef.current.contains(event.target as Node)
      ) {
        setIsTourOpen(false);
        if (!lockedRef.current) {
          updateSpeech(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isTourOpen, updateSpeech]);

  // Listen to cross-component events (Claps, Service clicks, Gallery detail open)
  useEffect(() => {
    if (!mounted) return;

    const handleSifanEvent = (event: Event) => {
      const detail = (event as CustomEvent<SifanReactDetail>).detail;
      if (!detail) return;

      if (detail.kind === "clap") {
        if (!canFire("event_clap", 2600)) {
          spawnParticles("heart", 2);
          return;
        }
        const totalUserClaps = getSessionTotalUserClaps();
        const text =
          totalUserClaps >= 10 && canFire("milestone_clap", 30000)
            ? `Wah, kamu udah kasih ${totalUserClaps} apresiasi! Baik banget 🥰`
            : `Makasih udah apresiasi "${detail.label || "karya ini"}"! 💖`;

        react({ text, mood: "love", duration: 3000 });
        return;
      }

      if (detail.kind === "service" && canFire("event_service", 4000)) {
        react({
          text: `Mantap! Mengintip layanan "${detail.label || "Nafis"}" 🚀`,
          mood: "excited",
          duration: 3000,
        });
        return;
      }

      if (detail.kind === "modal_open" && canFire("event_modal", 12000)) {
        react({
          text: `Lagi lihat detail "${detail.label || "item galeri"}" ya? 👀`,
          mood: "curious",
          duration: 2600,
        });
        return;
      }

      if (detail.kind === "filter" && canFire("event_filter", 2800)) {
        react({
          text: `Menyaring galeri: ${detail.label || "pilihanmu"} 🔍`,
          mood: "curious",
          duration: 2200,
        });
      }
    };

    window.addEventListener("sifan:react", handleSifanEvent);
    return () => window.removeEventListener("sifan:react", handleSifanEvent);
  }, [mounted, react, spawnParticles]);

  // Natural blinking
  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => {
      if (moodRef.current === "normal" || moodRef.current === "curious") {
        setIsBlinking(true);
        scheduleTimer(() => setIsBlinking(false), 140);
      }
    }, 3400);
    return () => clearInterval(id);
  }, [mounted, scheduleTimer]);

  // Random idle behaviour when user isn't hovering or in tour menu
  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => {
      if (
        lockedRef.current ||
        hoveredRef.current ||
        tourOpenRef.current ||
        moodRef.current === "sleepy" ||
        document.hidden
      ) {
        return;
      }
      if (Math.random() < 0.45) react(pick(SIFAN_IDLE_ACTIONS));
    }, 16000);
    return () => clearInterval(id);
  }, [mounted, react]);

  // Global cursor & touch tracking
  useEffect(() => {
    if (!mounted) return;

    let offsetRafId: number | null = null;
    let pendingPointer: {
      eyeX: number;
      eyeY: number;
      faceX: number;
      faceY: number;
      close: boolean;
    } | null = null;

    const flushOffsets = () => {
      offsetRafId = null;
      if (!pendingPointer) return;
      const next = pendingPointer;
      pendingPointer = null;
      setIsClose((prev) => (prev === next.close ? prev : next.close));
      setEyeOffset((prev) =>
        Math.abs(prev.x - next.eyeX) < 0.2 && Math.abs(prev.y - next.eyeY) < 0.2
          ? prev
          : { x: next.eyeX, y: next.eyeY },
      );
      setFaceOffset((prev) =>
        Math.abs(prev.x - next.faceX) < 0.2 &&
        Math.abs(prev.y - next.faceY) < 0.2
          ? prev
          : { x: next.faceX, y: next.faceY },
      );
    };

    const resetIdle = () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        if (!lockedRef.current && !hoveredRef.current && !tourOpenRef.current) {
          applyMood("sleepy");
          updateSpeech(null);
          setEyeOffset({ x: 0, y: 1.5 });
          setFaceOffset({ x: 0, y: 2 });
        }
      }, 13000);
    };

    const handlePointerLocation = (
      clientX: number,
      clientY: number,
      targetEl?: HTMLElement | null,
    ) => {
      const now = performance.now();
      const dt = now - lastMouse.current.time;
      const dx = clientX - lastMouse.current.x;
      const dy = clientY - lastMouse.current.y;
      const speed = dt > 0 ? Math.hypot(dx, dy) / dt : 0;
      lastMouse.current = { x: clientX, y: clientY, time: now };

      if (moodRef.current === "sleepy" && !lockedRef.current) {
        react({
          text: pick(SIFAN_WAKEUP_LINES),
          mood: "surprised",
          duration: 2400,
        });
      }
      resetIdle();

      if (!cloudRef.current) return;
      const rect = cloudRef.current.getBoundingClientRect();
      const cx = rect.right - 44;
      const cy = rect.bottom - 38;
      const ddx = clientX - cx;
      const ddy = clientY - cy;
      const dist = Math.hypot(ddx, ddy);

      if (moodRef.current !== "dizzy") {
        const angle = Math.atan2(ddy, ddx);
        const p = Math.min(dist / 22, 5.5);
        const f = Math.min(dist / 38, 4.2);
        pendingPointer = {
          eyeX: Math.cos(angle) * p,
          eyeY: Math.sin(angle) * p,
          faceX: Math.cos(angle) * f,
          faceY: Math.sin(angle) * f,
          close: dist < 115,
        };
        if (offsetRafId === null) {
          offsetRafId = window.requestAnimationFrame(flushOffsets);
        }
      } else {
        setIsClose((prev) => (prev === (dist < 115) ? prev : dist < 115));
      }

      // Shake detection over Sifan → dizzy
      if (dist < 110) {
        const s = shake.current;
        if (Math.abs(dx) > 3) {
          const sign = Math.sign(dx);
          if (s.dxSign !== 0 && sign !== s.dxSign) s.reversals.push(now);
          s.dxSign = sign;
        }
        if (Math.abs(dy) > 3) {
          const sign = Math.sign(dy);
          if (s.dySign !== 0 && sign !== s.dySign) s.reversals.push(now);
          s.dySign = sign;
        }
        s.reversals = s.reversals.filter((t) => now - t < 1400);

        if (s.reversals.length >= 6 && moodRef.current !== "dizzy") {
          s.reversals = [];
          react(
            {
              text: pick(SIFAN_DIZZY_LINES),
              mood: "dizzy",
              duration: 3200,
            },
            {
              text: "Huft... jangan gitu lagi ya, pusing tau 😣",
              mood: "angry",
              duration: 2200,
            },
          );
          return;
        }
      }

      // Fast whip near Sifan
      if (
        speed > 4.2 &&
        dist < 220 &&
        !lockedRef.current &&
        !hoveredRef.current
      ) {
        if (canFire("whip", 6000)) {
          react({
            text: pick([
              "Wuih, ngebut banget kursornya! 💨",
              "Awas rem blong! Kenceng banget 🚀",
            ]),
            mood: "surprised",
            duration: 2300,
          });
          return;
        }
      }

      // Hovering a Google CTA button
      if (
        targetEl?.closest?.(".btn-google-cta") &&
        !cloudRef.current.contains(targetEl) &&
        !lockedRef.current &&
        !tourOpenRef.current &&
        canFire("cta", 15000)
      ) {
        react({
          text: pick([
            "Ayo klik, tombolnya ada aura pelangi bergerak lho! 🌈",
            "Coba tekan tombolnya, gelombangnya muter lebih cepat! ✨",
          ]),
          mood: "excited",
          duration: 2600,
        });
        return;
      }

      if (!lockedRef.current && !hoveredRef.current) {
        applyMood(dist < 130 ? "curious" : "normal");
      }
    };

    const onMove = (e: MouseEvent) => {
      handlePointerLocation(e.clientX, e.clientY, e.target as HTMLElement | null);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        handlePointerLocation(touch.clientX, touch.clientY);
      }
    };

    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && !tourOpenRef.current) {
        cursorLeftWindow.current = true;
        if (canFire("leave", 10000)) {
          react({
            text: pick([
              "Eh, mau ke mana? Jangan pergi dulu 🥺",
              "Yah, kursornya keluar layar... ☁️",
            ]),
            mood: "sad",
            duration: 2600,
          });
        }
      }
    };

    const onOver = () => {
      if (cursorLeftWindow.current) {
        cursorLeftWindow.current = false;
        if (canFire("return", 10000) && !tourOpenRef.current) {
          react({
            text: pick([
              "Yay, kamu balik lagi! Sifan seneng 🤗",
              "Welcome back! Siap lanjut jelajah? ✨",
            ]),
            mood: "happy",
            duration: 2400,
          });
        }
      }
    };

    const onVisibility = () => {
      if (!document.hidden && canFire("tab", 25000)) {
        react({
          text: "Selamat datang kembali! Sifan nungguin lho 👋",
          mood: "love",
          duration: 3000,
        });
      }
    };

    const onCopy = () => {
      if (canFire("copy", 10000)) {
        react({
          text: pick([
            "Teks disalin! Mau disimpan ke mana tuh? 📋",
            "Copied! Jangan lupa dipelajari ya ilmunya ✨",
          ]),
          mood: "curious",
          duration: 2600,
        });
      }
    };

    resetIdle();
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("copy", onCopy);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("copy", onCopy);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      if (offsetRafId !== null) window.cancelAnimationFrame(offsetRafId);
    };
  }, [mounted, react, applyMood, updateSpeech]);

  // Scroll commentary & fast-scroll reaction
  useEffect(() => {
    if (!mounted) return;

    const onScroll = () => {
      const now = performance.now();
      const currentScrollY = window.scrollY;
      const dy = Math.abs(currentScrollY - lastScroll.current.y);
      const dt = now - lastScroll.current.time;
      lastScroll.current = { y: currentScrollY, time: now };

      let fastScrolled = false;
      if (
        !tourOpenRef.current &&
        !isProgrammaticScrolling() &&
        dt > 0 &&
        dt < 100 &&
        dy / dt > 3.5 &&
        canFire("fastScroll", 8000)
      ) {
        react({
          text: pick([
            "Woaa, pelan-pelan scroll-nya! 🎢",
            "Wusshhh! Meluncur kenceng banget 🚀",
          ]),
          mood: "wheee",
          duration: 2200,
        });
        fastScrolled = true;
      }

      if (context.page !== "home") return;

      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const mid = winHeight * 0.45;
      let matchedId: string | null = null;
      for (const id of [
        "contact",
        "services",
        "galeri",
        "track-record",
        "home",
      ]) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          matchedId = id;
          break;
        }
      }
      if (!matchedId && currentScrollY + winHeight >= docHeight - 120) {
        matchedId = "contact";
      }

      if (matchedId && lastSection.current !== matchedId) {
        lastSection.current = matchedId;
        setActiveSectionLabel(SECTION_LABELS[matchedId] || "Beranda");

        if (tourOpenRef.current || fastScrolled) return;

        if (
          matchedId === "contact" &&
          currentScrollY + winHeight >= docHeight - 80 &&
          canFire("reachBottom", 28000)
        ) {
          react({
            text: "Udah sampai paling bawah! Yuk kolaborasi bareng Nafis 👇",
            mood: "love",
            duration: 3200,
          });
          return;
        }

        const comments = SECTION_COMMENTS[matchedId];
        if (
          comments &&
          comments.length > 0 &&
          !hoveredRef.current &&
          moodRef.current !== "dizzy"
        ) {
          const pool =
            comments.length > 1
              ? comments.filter((c) => c.text !== speechRef.current)
              : comments;
          react({ ...pick(pool.length > 0 ? pool : comments), duration: 3000 });
        }
      }
    };

      let initRafId: number | null = null;
      if (context.page === "home") {
        initRafId = window.requestAnimationFrame(() => {
          const docHeight = document.documentElement.scrollHeight;
          const winHeight = window.innerHeight;
          const mid = winHeight * 0.45;
          let matchedId: string | null = null;
          for (const id of [
            "contact",
            "services",
            "galeri",
            "track-record",
            "home",
          ]) {
            const el = document.getElementById(id);
            if (!el) continue;
            const r = el.getBoundingClientRect();
            if (r.top <= mid && r.bottom >= mid) {
              matchedId = id;
              break;
            }
          }
          if (!matchedId && window.scrollY + winHeight >= docHeight - 120) {
            matchedId = "contact";
          }
          if (matchedId) {
            lastSection.current = matchedId;
            setActiveSectionLabel(SECTION_LABELS[matchedId] || "Beranda");
          }
        });
      }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (initRafId !== null) window.cancelAnimationFrame(initRafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mounted, react, context.page]);

  // Gentle hover petting → love
  useEffect(() => {
    if (!isHovered) return;
    hoverStart.current = Date.now();
    pettedThisHover.current = false;
    const id = setInterval(() => {
      if (
        !pettedThisHover.current &&
        Date.now() - hoverStart.current > 1800 &&
        moodRef.current !== "dizzy" &&
        moodRef.current !== "angry"
      ) {
        pettedThisHover.current = true;
        react({
          text: pick(SIFAN_PETTING_LINES),
          mood: "love",
          duration: 3000,
        });
      }
    }, 300);
    return () => clearInterval(id);
  }, [isHovered, react]);

  const snapBackToRightEdge = () => {
    void animate(dragX, 0, { type: "spring", stiffness: 280, damping: 24 });
    void animate(dragY, 0, { type: "spring", stiffness: 280, damping: 24 });
    setIsDraggedAway(false);
    react({
      text: "Hap! Kembali bersandar rapi di tepi kanan ✨",
      mood: "happy",
      duration: 2400,
    });
  };

  const handleTourAction = (topic: SifanTourTopic) => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });

    if (topic === "featured") {
      smoothScrollToId("galeri");
    } else if (topic === "about") {
      const targetEl = document.getElementById("track-record");
      if (targetEl) smoothScrollToId("track-record");
      else smoothScrollTo(0);
    } else if (topic === "services") {
      smoothScrollToId("services");
    }

    react(buildTourReply(topic, context));
  };

  const handleGalleryFilterChip = (filter: GalleryMediaFilter) => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    window.dispatchEvent(
      new CustomEvent<GalleryMediaFilter>("sifan:galeri-filter", {
        detail: filter,
      }),
    );
    const label =
      filter === "image"
        ? "menampilkan Foto & Desain 🖼️"
        : filter === "video"
          ? "menampilkan Video 🎬"
          : "menampilkan Semua Galeri ✨";
    react({ text: `Sip, ${label}!`, mood: "happy", duration: 2400 });
  };

  const triggerSalto = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    const isRoyal = getStoredTreats() >= 15;
    setSpinCount((c) => c + (isRoyal ? 2 : 1));
    react({
      text: isRoyal
        ? "Double salto Sultan Awan! 👑🤸✨"
        : pick([
            "Wiii~ salto 360 derajat! 🤸",
            "Ta-da! Akrobatik awan andalan Nafis 😎",
          ]),
      mood: "wheee",
      duration: 2400,
    });
    if (isRoyal) {
      spawnParticles(["candy", "star", "sparkle"], 6);
    }
  };

  const handleTreat = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    const count = incrementStoredTreats();
    const { reaction, spinDelta, burstCount } = buildTreatReaction(count);
    if (spinDelta > 0) {
      setSpinCount((c) => c + spinDelta);
    }
    react(reaction);
    spawnParticles(
      count >= 15
        ? ["candy", "star", "heart"]
        : count >= 6
          ? ["candy", "heart"]
          : "candy",
      burstCount,
    );
  };

  const triggerCandyParty = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    setSpinCount((c) => c + 2);
    react({
      text: pick([
        "Pesta Awan Sultan dimulai! Hujan gulali & bintang buat kamu 👑🍭✨",
        "Waktunya perayaan Raja Awan! Makasih udah mampir lama-lama 🎉🍬",
      ]),
      mood: "wheee",
      duration: 4600,
    });
    spawnParticles(["candy", "heart", "star", "sparkle"], 8);
  };

  const handleResetTreats = () => {
    resetStoredTreats();
    react({
      text: "Awanku kembali ke mode putih klasik! Siap kumpulin permen dari awal ☁️✨",
      mood: "happy",
      duration: 3200,
    });
  };

  const handleSurprise = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    react(buildSurpriseReply(context));
  };

  const triggerCoolMode = () => {
    trackOncePerSession("sifan_tour", { type: "sifan_tour" });
    react({
      text: pick([
        "Sip, mode kacamata santai aktif! 😎☁️",
        "Santai dulu di tepi kanan sambil mantau web Nafis 😎✨",
      ]),
      mood: "cool",
      duration: 4500,
    });
  };

  const handleClick = () => {
    if (justDragged.current) return;

    if (clickDebounceTimer.current) clearTimeout(clickDebounceTimer.current);

    clickDebounceTimer.current = setTimeout(() => {
      const now = Date.now();
      clickTimes.current = [
        ...clickTimes.current.filter((t) => now - t < 1800),
        now,
      ];

      if (clickTimes.current.length >= 5) {
        clickTimes.current = [];
        setIsTourOpen(false);
        react({
          text: pick(SIFAN_ANGRY_LINES),
          mood: "angry",
          duration: 3000,
        });
        return;
      }

      interactionCountRef.current += 1;

      if (!tourOpenRef.current) {
        setIsTourOpen(true);
        const prompt =
          interactionCountRef.current % 4 === 0
            ? pick(SIFAN_CLICK_DIALOGUES)
            : {
                text:
                  context.page === "galeri"
                    ? "Mau filter Galeri atau kembali ke Beranda? Pilih di bawah ya! 🧭"
                    : "Mau langsung ke mana nih? Pilih panduan cepat di bawah 👇",
                mood: "happy" as CloudMood,
                duration: 6500,
              };
        react(prompt);
        return;
      }

      react({ ...pick(SIFAN_CLICK_DIALOGUES), duration: 4200 });
    }, 220);
  };

  const handleDoubleClick = () => {
    if (justDragged.current) return;
    if (clickDebounceTimer.current) clearTimeout(clickDebounceTimer.current);
    triggerSalto();
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    react({
      text: pick([
        "Ehh! Klik kiri aja ya, gak ada rahasia di balik awanku 🤫",
        "Mau intip resep awan empuk? Rahasia negara! ☁️",
      ]),
      mood: "surprised",
      duration: 2800,
    });
  };

  if (!mounted) return null;

  const m: CloudMood =
    isHovered && (mood === "normal" || mood === "curious") ? "happy" : mood;
  const glowing = isClose || isHovered || isTourOpen;
  const blush =
    m === "happy" ||
    m === "love" ||
    m === "excited" ||
    m === "wheee" ||
    m === "angry" ||
    m === "cool";
  const candyTier = getCandyTier(treatCount);
  const candyProgress = getCandyProgressPercent(treatCount, candyTier);

  // Edge-peeking slide wrapper math: keeps both eyes & smile fully visible when idle,
  // while sliding cleanly left when active/speaking/hovered/tour open.
  const isActivated =
    isDraggedAway ||
    isHovered ||
    isTourOpen ||
    isClose ||
    Boolean(speech) ||
    m !== "normal";

  const dockSlideX = isDraggedAway ? 0 : isActivated ? -10 : 24;

  const bodyAnimate =
    m === "dizzy"
      ? { y: 0, rotate: [0, -10, 10, -8, 8, 0], x: 0, scale: 1 }
      : m === "angry"
        ? { y: 0, rotate: 0, x: [0, -3, 3, -3, 3, 0], scale: 1 }
        : m === "excited" || m === "wheee"
          ? { y: [0, -9, 0], rotate: 0, x: 0, scale: 1.06 }
          : m === "sad"
            ? { y: 4, rotate: 0, x: 0, scale: 0.97 }
            : {
                y: [0, -5, 0],
                rotate: isHovered ? [0, -2, 2, 0] : 0,
                x: 0,
                scale: glowing ? 1.04 : 1,
              };

  const bodyTransition =
    m === "dizzy"
      ? {
          rotate: {
            duration: 0.9,
            repeat: Infinity,
            ease: "easeInOut" as const,
          },
        }
      : m === "angry"
        ? { x: { duration: 0.4, repeat: Infinity } }
        : m === "excited" || m === "wheee"
          ? {
              y: { duration: 0.5, repeat: Infinity, ease: "easeOut" as const },
              scale: { duration: 0.2 },
            }
          : {
              y: {
                duration: m === "sleepy" ? 4.5 : 3.2,
                repeat: Infinity,
                ease: "easeInOut" as const,
              },
              rotate: { duration: 0.6, repeat: isHovered ? Infinity : 0 },
              scale: { duration: 0.25 },
            };

  const tourChipBase =
    `rounded-full border px-2.5 py-1 type-micro font-body font-medium transition-colors cursor-pointer ${PUBLIC_FOCUS_RING}`;
  const tourChipNeutral = `${tourChipBase} border-white/15 bg-white/5 text-white/85 hover:bg-white/15`;
  const tourChipBlue = `${tourChipBase} border-blue-400/25 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25`;
  const tourChipViolet = `${tourChipBase} border-violet-400/25 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25`;
  const tourChipAmber = `${tourChipBase} border-amber-400/25 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25`;

  type TourChipAction =
    | "featured"
    | "about"
    | "services"
    | "all-gallery"
    | "surprise"
    | "filter-image"
    | "filter-video"
    | "filter-all"
    | "go-home"
    | "treat"
    | "party"
    | "salto"
    | "cool";

  const onTourChip = (action: TourChipAction) => {
    switch (action) {
      case "featured":
        handleTourAction("featured");
        break;
      case "about":
        handleTourAction("about");
        break;
      case "services":
        handleTourAction("services");
        break;
      case "all-gallery":
        trackOncePerSession("sifan_tour", { type: "sifan_tour" });
        router.push("/galeri");
        break;
      case "surprise":
        handleSurprise();
        break;
      case "filter-image":
        handleGalleryFilterChip("image");
        break;
      case "filter-video":
        handleGalleryFilterChip("video");
        break;
      case "filter-all":
        handleGalleryFilterChip("all");
        break;
      case "go-home":
        router.push("/");
        break;
      case "treat":
        handleTreat();
        break;
      case "party":
        triggerCandyParty();
        break;
      case "salto":
        triggerSalto();
        break;
      case "cool":
        triggerCoolMode();
        break;
    }
  };

  const tourChips: Array<{
    action: TourChipAction;
    label: string;
    className: string;
    title?: string;
  }> = [
    ...(context.page === "home"
      ? [
          {
            action: "featured" as const,
            label: "✨ Galeri Pilihan",
            className: tourChipBlue,
          },
          {
            action: "about" as const,
            label: "🧬 Tentang Nafis",
            className: tourChipNeutral,
          },
          ...((context.servicesTitles?.length ?? 0) > 0
            ? [
                {
                  action: "services" as const,
                  label: "💼 Layanan",
                  className: tourChipNeutral,
                },
              ]
            : []),
          {
            action: "all-gallery" as const,
            label: "📂 Semua Galeri",
            className: tourChipViolet,
          },
          {
            action: "surprise" as const,
            label: "🎲 Kejutan",
            className: tourChipAmber,
          },
        ]
      : [
          {
            action: "filter-image" as const,
            label: "🖼️ Foto & Desain",
            className: tourChipBlue,
          },
          {
            action: "filter-video" as const,
            label: "🎬 Video",
            className: tourChipNeutral,
          },
          {
            action: "filter-all" as const,
            label: "Semua",
            className: tourChipNeutral,
          },
          {
            action: "go-home" as const,
            label: "🏠 Beranda",
            className: tourChipViolet,
          },
        ]),
    {
      action: "treat",
      label: candyTier.hasCottonCandyTint ? "🍭 Gulali" : "🍬 Permen",
      title:
        candyTier.nextMilestone !== null
          ? `Berikan permen (${treatCount}/${candyTier.nextMilestone})`
          : `Permen Sultan (${treatCount})`,
      className: `${tourChipBase} ${candyTier.badgeClass} hover:brightness-110`,
    },
    ...(candyTier.hasCrown
      ? [
          {
            action: "party" as const,
            label: "👑 Pesta Awan",
            className: `${tourChipBase} border-amber-300/35 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30`,
          },
        ]
      : []),
    {
      action: "salto",
      label: "🤸 Salto!",
      className: tourChipNeutral,
    },
    {
      action: "cool",
      label: "😎 Keren",
      className: tourChipNeutral,
    },
  ];

  return (
    <motion.div
      ref={cloudRef}
      drag
      dragMomentum={false}
      whileDrag={{ scale: 1.07, cursor: "grabbing" }}
      onDragStart={() => {
        justDragged.current = true;
        react({
          text: "Wiii~ Sifan terbang! 🎈",
          mood: "wheee",
          duration: 60000,
        });
      }}
      onDragEnd={() => {
        const movedDist = Math.hypot(dragX.get(), dragY.get());
        setIsDraggedAway(movedDist > 28);
        react({
          text: pick(SIFAN_LANDING_LINES),
          mood: "happy",
          duration: 2800,
        });
        scheduleTimer(() => {
          justDragged.current = false;
        }, 220);
      }}
      initial={{ opacity: 0, scale: 0.7, x: 40 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      style={{
        position: "fixed",
        bottom: "max(1rem, env(safe-area-inset-bottom, 1rem))",
        right: 0,
        x: dragX,
        y: dragY,
      }}
      className="z-40 select-none touch-none"
    >
      <div className="relative flex flex-col items-end">
        {/* Speech & Quick Tour Bubble (opens cleanly leftward so never clips off-screen) */}
        <AnimatePresence>
          {(speech || isTourOpen) && (
            <motion.div
              key="sifan-bubble"
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.92 }}
              transition={{ duration: 0.18 }}
              className="mr-3 mb-2.5 w-max max-w-[min(272px,calc(100vw-24px))] rounded-2xl border border-white/15 bg-[#141619]/95 px-3.5 py-2.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.8)] backdrop-blur-xl relative break-words"
            >
              {isTourOpen && (
                <div className="mb-1.5 border-b border-white/10 pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="type-micro font-heading font-semibold uppercase tracking-wider text-blue-300 truncate">
                        ☁️ Sifan · {activeSectionLabel}
                      </span>
                      {treatCount > 0 && (
                        <span
                          title={`${treatCount} permen (Lv.${candyTier.level} ${candyTier.label})`}
                          className={`rounded-full border px-1.5 py-0.2 type-micro font-body font-medium shrink-0 ${candyTier.badgeClass}`}
                        >
                          🍬 {treatCount} · Lv.{candyTier.level}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {treatCount >= 10 && (
                        <button
                          type="button"
                          onClick={handleResetTreats}
                          title="Kembalikan Sifan ke awan putih klasik"
                          aria-label="Reset evolusi permen Sifan"
                          className="rounded-full p-0.5 text-white/45 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                        >
                          <RotateCcw size={11} />
                        </button>
                      )}
                      {isDraggedAway && (
                        <button
                          type="button"
                          onClick={snapBackToRightEdge}
                          title="Kembalikan Sifan ke tepi kanan"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 type-micro font-body text-white/80 hover:bg-white/15 transition-colors cursor-pointer"
                        >
                          <CornerDownRight size={10} />
                          <span>Rata kanan</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setIsTourOpen(false);
                          updateSpeech(null);
                        }}
                        aria-label="Tutup panel panduan Sifan"
                        className="rounded-full p-0.5 text-white/50 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                  {treatCount > 0 && (
                    <div className="mt-1.5 space-y-1">
                      <div className="flex items-center justify-between type-micro font-body text-white/60">
                        <span>
                          {candyTier.nextMilestone !== null
                            ? `Evolusi Lv.${candyTier.level} ${candyTier.label} (${treatCount}/${candyTier.nextMilestone})`
                            : `Max Evolusi: Lv.5 ${candyTier.label}`}
                        </span>
                        <span>{candyProgress}%</span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${candyTier.barClass}`}
                          style={{ width: `${candyProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {speech && (
                <p className="type-caption font-body font-medium leading-snug text-white/90">
                  {speech}
                </p>
              )}

              {isTourOpen && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tourChips.map((chip) => (
                    <button
                      key={chip.action}
                      type="button"
                      onClick={() => onTourChip(chip.action)}
                      title={chip.title}
                      className={chip.className}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="pointer-events-none absolute -bottom-1.5 right-7 h-3 w-3 rotate-45 border-b border-r border-white/15 bg-[#141619]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edge-peeking slide wrapper */}
        <motion.div
          animate={{ x: dockSlideX }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="relative"
        >
          {/* Floating SVG Particle Bursts */}
          <div className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-30">
            <AnimatePresence>
              {particles.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0.95, y: 0, x: p.x, scale: 0.6 }}
                  animate={{ opacity: 0, y: -32, x: p.x * 1.4, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1.05,
                    delay: p.delay,
                    ease: "easeOut",
                  }}
                  className="absolute type-body-sm font-bold drop-shadow"
                >
                  {p.kind === "candy" ? (
                    <span>{p.id % 2 === 0 ? "🍬" : "🍭"}</span>
                  ) : p.kind === "heart" ? (
                    <span className="text-rose-400">♥</span>
                  ) : p.kind === "star" ? (
                    <span className="text-violet-300">✦</span>
                  ) : (
                    <span className="text-amber-300">✨</span>
                  )}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          {/* Sleeping Zzz */}
          <AnimatePresence>
            {m === "sleepy" && !speech && !isTourOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute -top-4 left-4"
              >
                <motion.span
                  animate={{ y: [-2, -14], x: [0, -5], opacity: [0, 0.9, 0] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="block type-caption font-heading font-bold text-blue-300"
                >
                  Zzz
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className="group relative flex items-center justify-center"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.div
              animate={{ rotate: spinCount * 360 }}
              transition={{ duration: 0.7, ease: "easeInOut" }}
            >
              <motion.button
                type="button"
                onClick={handleClick}
                onDoubleClick={handleDoubleClick}
                onContextMenu={handleContextMenu}
                aria-label="Berinteraksi dan buka pemandu tur Sifan"
                animate={bodyAnimate}
                transition={bodyTransition}
                whileTap={{ scale: 0.9 }}
                className={`relative h-[68px] w-[88px] sm:h-[76px] sm:w-[98px] cursor-grab active:cursor-grabbing rounded-full ${PUBLIC_FOCUS_RING}`}
              >
                {/* Mood-reactive ambient halo */}
                <div
                  className={`absolute inset-2 rounded-full blur-xl transition-opacity duration-500 ${
                    m === "angry"
                      ? "bg-rose-500/45 opacity-95"
                      : m === "dizzy"
                        ? "bg-violet-400/45 opacity-95"
                        : m === "love"
                          ? "bg-pink-400/45 opacity-95"
                          : candyTier.hasCrown
                            ? "bg-gradient-to-r from-amber-400/50 via-pink-400/40 to-violet-400/40 opacity-95"
                            : candyTier.hasCottonCandyTint
                              ? "bg-gradient-to-r from-pink-400/40 via-fuchsia-400/35 to-blue-400/35 opacity-85"
                              : glowing
                                ? "bg-gradient-to-r from-blue-400/45 via-violet-400/40 to-emerald-400/40 opacity-95"
                                : "bg-blue-400/20 opacity-55"
                  }`}
                />

                <SifanSvg
                  mood={m}
                  isBlinking={isBlinking}
                  blush={blush}
                  eyeOffset={eyeOffset}
                  faceOffset={faceOffset}
                  candyTier={candyTier}
                />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
