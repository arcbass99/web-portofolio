"use client";

import type { SifanMood, SifanSectionMeta } from "./sifanData";

export type SifanPulseTone = "rose" | "blue" | "amber" | null;

type SifanOrbProps = {
  mood: SifanMood;
  isBlinking: boolean;
  isActive: boolean;
  sectionMeta: SifanSectionMeta;
  eyeOffset: { x: number; y: number };
  tiltDeg: number;
  spinCount: number;
  pulseTone: SifanPulseTone;
};

const GEMINI_RIM_GRADIENT =
  "conic-gradient(from 0deg, transparent 0deg, transparent 110deg, #fbbc05 160deg, #34a853 200deg, #24d69b 240deg, #4285f4 285deg, #9b72cf 325deg, transparent 360deg)";

export function SifanOrb({
  mood,
  isBlinking,
  isActive,
  sectionMeta,
  eyeOffset,
  tiltDeg,
  spinCount,
  pulseTone,
}: SifanOrbProps) {
  const eyeColor =
    pulseTone === "rose" || mood === "love"
      ? "#fda4af"
      : pulseTone === "amber" || mood === "annoyed"
        ? "#fcd34d"
        : mood === "dizzy"
          ? "#c4b5fd"
          : pulseTone === "blue"
            ? "#93c5fd"
            : sectionMeta.eyeColor;

  const ambientGlow =
    pulseTone === "rose" || mood === "love"
      ? "rgba(244, 63, 94, 0.46)"
      : pulseTone === "amber" || mood === "annoyed"
        ? "rgba(245, 158, 11, 0.42)"
        : mood === "dizzy"
          ? "rgba(167, 139, 250, 0.45)"
          : pulseTone === "blue"
            ? "rgba(96, 165, 250, 0.44)"
            : sectionMeta.glowColor;

  const eyeTransform = `translate(${eyeOffset.x.toFixed(2)}, ${eyeOffset.y.toFixed(2)})`;
  const eyesClosed = isBlinking || mood === "sleepy";

  const renderEyes = () => {
    if (mood === "dizzy") {
      return (
        <g stroke={eyeColor} strokeWidth="2.3" strokeLinecap="round" fill="none">
          <path d="M14.2 21.2L19.8 26.8M19.8 21.2L14.2 26.8" />
          <path d="M28.2 21.2L33.8 26.8M33.8 21.2L28.2 26.8" />
        </g>
      );
    }

    if (mood === "annoyed") {
      return (
        <g stroke={eyeColor} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M13.5 22.8L20.5 25" />
          <path d="M34.5 22.8L27.5 25" />
        </g>
      );
    }

    if (eyesClosed) {
      return (
        <g stroke={eyeColor} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M13.5 24.5H20.5" opacity={mood === "sleepy" ? 0.55 : 0.9} />
          <path d="M27.5 24.5H34.5" opacity={mood === "sleepy" ? 0.55 : 0.9} />
        </g>
      );
    }

    if (mood === "wink") {
      return (
        <>
          <path
            d="M13.5 25.5C15.2 21.8 18.8 21.8 20.5 25.5"
            stroke={eyeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <rect
            x={28.1}
            y={20.1}
            width={5.8}
            height={7.8}
            rx={2.9}
            fill={eyeColor}
          />
        </>
      );
    }

    if (mood === "happy" || mood === "love") {
      return (
        <g stroke={eyeColor} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M13.5 25.5C15.2 21.8 18.8 21.8 20.5 25.5" />
          <path d="M27.5 25.5C29.2 21.8 32.8 21.8 34.5 25.5" />
        </g>
      );
    }

    const ry = mood === "surprised" ? 5.2 : mood === "curious" ? 4.4 : 3.9;
    const rx = mood === "surprised" ? 3.4 : 2.9;

    return (
      <g fill={eyeColor}>
        <rect
          x={17 - rx}
          y={24 - ry}
          width={rx * 2}
          height={ry * 2}
          rx={rx}
        />
        <rect
          x={31 - rx}
          y={24 - ry}
          width={rx * 2}
          height={ry * 2}
          rx={rx}
        />
      </g>
    );
  };

  return (
    <span
      className="relative flex h-[46px] w-[46px] sm:h-[52px] sm:w-[52px] items-center justify-center rounded-full"
      style={{
        transform: `rotate(${spinCount * 360 + tiltDeg}deg)`,
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Adaptive Section / Reaction Ambient Glow */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 rounded-full blur-lg transition-all duration-500 ${
          pulseTone ? "scale-110 opacity-100" : isActive ? "opacity-90" : "opacity-65"
        }`}
        style={{ background: ambientGlow }}
      />

      {/* Subtle Gemini Chromatic Rim */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full overflow-hidden transition-opacity duration-300 ${
          isActive || pulseTone ? "opacity-90" : "opacity-25 group-hover:opacity-80"
        }`}
      >
        <span
          className="absolute left-1/2 top-1/2 h-[220%] w-[220%] animate-[google-spin_4s_linear_infinite]"
          style={{ background: GEMINI_RIM_GRADIENT }}
        />
      </span>

      {/* Solid Dark Smoked Orb Body */}
      <span className="relative z-10 flex h-[calc(100%-2.5px)] w-[calc(100%-2.5px)] items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[radial-gradient(circle_at_35%_26%,#262b35_0%,#14171d_48%,#0a0c10_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-6px_12px_rgba(0,0,0,0.72),0_10px_28px_-6px_rgba(0,0,0,0.9)]">
        {/* Minimalist Expressive Eyes */}
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="relative z-10 h-full w-full"
          style={{
            filter: `drop-shadow(0 0 5px ${ambientGlow})`,
          }}
        >
          <g
            transform={eyeTransform}
            style={{ transition: "transform 90ms linear" }}
          >
            {renderEyes()}
          </g>
        </svg>
      </span>
    </span>
  );
}
