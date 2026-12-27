import type { CandyTier, CloudMood } from "./sifanData";
import { EYE_L, EYE_R, INK, heart, spiral } from "./sifanData";

type SifanSvgProps = {
  mood: CloudMood;
  isBlinking: boolean;
  blush: boolean;
  eyeOffset: { x: number; y: number };
  faceOffset: { x: number; y: number };
  candyTier: CandyTier;
};

export function SifanSvg({
  mood: m,
  isBlinking,
  blush,
  eyeOffset,
  faceOffset,
  candyTier,
}: SifanSvgProps) {
  const bodyGradId = candyTier.hasCottonCandyTint
    ? "cloudBodyGradCandy"
    : "cloudBodyGrad";
  const rimGradId = candyTier.hasCottonCandyTint
    ? "cloudRimGradCandy"
    : "cloudRimGrad";
  const eyeT = `translate(${eyeOffset.x.toFixed(2)}, ${eyeOffset.y.toFixed(2)})`;
  const cheekOpacity =
    m === "angry" ? 0.8 : blush ? 0.65 : m === "sad" ? 0.15 : 0.35;

  const renderEyes = () => {
    if (m === "dizzy") {
      return [EYE_L, EYE_R].map((e, i) => (
        <path
          key={i}
          d={spiral(e.x, e.y)}
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`${i === 0 ? 0 : 360} ${e.x} ${e.y}`}
            to={`${i === 0 ? 360 : 0} ${e.x} ${e.y}`}
            dur="0.9s"
            repeatCount="indefinite"
          />
        </path>
      ));
    }
    if (isBlinking || m === "sleepy") {
      return (
        <>
          <path
            d="M42 46C44.5 48.5 48.5 48.5 51 46"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M71 46C73.5 48.5 77.5 48.5 80 46"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );
    }
    if (m === "love") {
      return (
        <>
          <path d={heart(EYE_L.x, EYE_L.y)} fill="#E11D48" />
          <path d={heart(EYE_R.x, EYE_R.y)} fill="#E11D48" />
        </>
      );
    }
    if (m === "happy" || m === "excited") {
      return (
        <>
          <path
            d="M41 47C43.5 42.5 48.5 42.5 51 47"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M71 47C73.5 42.5 78.5 42.5 81 47"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );
    }
    if (m === "wink") {
      return (
        <>
          <path
            d="M41 46.5C44 43 48.5 43 51 46.5"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <g transform={eyeT}>
            <circle cx={EYE_R.x} cy={EYE_R.y} r="4.8" fill="#0F172A" />
            <circle
              cx={EYE_R.x + 1.7}
              cy={EYE_R.y - 1.7}
              r="1.7"
              fill="white"
            />
          </g>
        </>
      );
    }
    if (m === "cool") {
      return (
        <g>
          {/* Bridge & frames */}
          <path
            d="M36 44.5H86"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="38"
            y="40.5"
            width="17"
            height="10.5"
            rx="4.2"
            fill="#0F172A"
          />
          <rect
            x="67"
            y="40.5"
            width="17"
            height="10.5"
            rx="4.2"
            fill="#0F172A"
          />
          {/* Crisp glare streaks on lenses */}
          <path
            d="M41.5 47.5L46 42.5"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M70.5 47.5L75 42.5"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      );
    }
    if (m === "wheee") {
      return (
        <>
          <path
            d="M42 43L50 46.5L42 50"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M80 43L72 46.5L80 50"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );
    }
    const r = m === "surprised" ? 5.6 : m === "curious" ? 5.1 : 4.5;
    return (
      <>
        {m === "angry" && (
          <>
            <path
              d="M40 37.5L51 40.5"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M82 37.5L71 40.5"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        )}
        {m === "sad" && (
          <>
            <path
              d="M41 40.5L51 37.5"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M81 40.5L71 37.5"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        )}
        <g transform={eyeT}>
          {[EYE_L, EYE_R].map((e, i) => (
            <g key={i}>
              <circle cx={e.x} cy={e.y} r={r} fill="#0F172A" />
              <circle
                cx={e.x + 1.6}
                cy={e.y - 1.8}
                r={m === "surprised" ? 2 : 1.7}
                fill="white"
              />
              {m === "surprised" && (
                <circle cx={e.x - 1.5} cy={e.y + 2} r="1" fill="white" />
              )}
            </g>
          ))}
        </g>
        {m === "sad" && (
          <path
            d="M52 50C52 50 50.2 53 50.2 54.2C50.2 55.2 51 56 52 56C53 56 53.8 55.2 53.8 54.2C53.8 53 52 50 52 50Z"
            fill="#60A5FA"
          />
        )}
      </>
    );
  };

  const renderMouth = () => {
    switch (m) {
      case "surprised":
        return <ellipse cx="61" cy="55.5" rx="3.2" ry="4" fill={INK} />;
      case "sleepy":
        return <circle cx="61" cy="55" r="2.2" fill="#64748B" />;
      case "dizzy":
        return (
          <path
            d="M54 55.5Q56.5 52.5 59 55.5T64 55.5T69 55.5"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        );
      case "angry":
        return (
          <path
            d="M56.5 57C58.5 54.5 63.5 54.5 65.5 57"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
      case "sad":
        return (
          <path
            d="M56 57.5C58 54 64 54 66 57.5"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
      case "wheee":
      case "excited":
        return (
          <path
            d="M54 52C55.5 60 66.5 60 68 52Z"
            fill="#E11D48"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case "happy":
      case "love":
        return (
          <path
            d="M55 52.5C56.8 57.5 65.2 57.5 67 52.5Z"
            fill="#E11D48"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case "cool":
        return (
          <path
            d="M56.5 54.5C59 56.8 64.2 56.2 66.5 53.2"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
      case "curious":
        return (
          <path
            d="M56.5 53.5C58.5 56.5 63.5 56.5 65.5 53.5"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        );
      default:
        return (
          <path
            d="M57 53.5C58.8 55.8 63.2 55.8 65 53.5"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <svg
      viewBox="0 -8 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="relative z-10 h-full w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]"
    >
      <defs>
        <linearGradient
          id={bodyGradId}
          x1="20"
          y1="12"
          x2="100"
          y2="82"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor={candyTier.hasCottonCandyTint ? "#FFF7FC" : "#FFFFFF"}
          />
          <stop
            offset="65%"
            stopColor={candyTier.hasCottonCandyTint ? "#FCE7F3" : "#F1F6FF"}
          />
          <stop
            offset="100%"
            stopColor={candyTier.hasCottonCandyTint ? "#E9D5FF" : "#DCE8FF"}
          />
        </linearGradient>
        <linearGradient
          id={rimGradId}
          x1="0"
          y1="0"
          x2="120"
          y2="92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop
            offset="50%"
            stopColor={candyTier.hasCottonCandyTint ? "#F472B6" : "#93C5FD"}
            stopOpacity={candyTier.hasCottonCandyTint ? "0.65" : "0.55"}
          />
          <stop
            offset="100%"
            stopColor={candyTier.hasCottonCandyTint ? "#A78BFA" : "#C4B5FD"}
            stopOpacity={candyTier.hasCottonCandyTint ? "0.75" : "0.65"}
          />
        </linearGradient>
      </defs>

      <path
        d="M34 76H88C101.255 76 112 65.2548 112 52C112 40.312 103.649 30.5775 92.5647 28.4368C88.7866 15.4904 76.8267 6 62.6 6C46.5015 6 33.2571 18.1835 31.5473 33.8299C19.5037 35.1078 10 45.3007 10 57.7C10 67.8068 18.1932 76 28.3 76H34Z"
        fill={`url(#${bodyGradId})`}
        stroke={`url(#${rimGradId})`}
        strokeWidth="2.2"
      />
      <path
        d="M42 24C47 15 56 11 66 12"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Progressive candy evolution accessories */}
      {candyTier.hasStarClip && !candyTier.hasCrown && (
        <g transform="translate(82, 19) rotate(14)">
          <path
            d="M0 -6.5L1.8 -2.1L6.5 -1.8L2.8 1.3L4 5.9L0 3.3L-4 5.9L-2.8 1.3L-6.5 -1.8L-1.8 -2.1Z"
            fill="#FDE047"
            stroke="#F59E0B"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0.3" r="1.4" fill="#FB7185" />
        </g>
      )}
      {candyTier.hasCrown && (
        <g>
          <path
            d="M52.5 8L50.5 -2L57.5 3L62.5 -4.5L67.5 3L74.5 -2L72.5 8Z"
            fill="#FDE047"
            stroke="#D97706"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect
            x="52"
            y="6.8"
            width="21"
            height="2.5"
            rx="1.25"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="0.9"
          />
          <circle cx="62.5" cy="4" r="1.4" fill="#FB7185" />
          <circle cx="50.5" cy="-2" r="1.2" fill="#FEF9C3" />
          <circle cx="62.5" cy="-4.5" r="1.35" fill="#FEF9C3" />
          <circle cx="74.5" cy="-2" r="1.2" fill="#FEF9C3" />
        </g>
      )}

      <g
        transform={
          m === "dizzy"
            ? undefined
            : `translate(${faceOffset.x.toFixed(2)}, ${faceOffset.y.toFixed(2)})`
        }
      >
        {[39, 83].map((cx) => (
          <ellipse
            key={cx}
            cx={cx}
            cy="54"
            rx={blush ? 6.2 : 4.8}
            ry="3.2"
            fill="#FB7185"
            opacity={cheekOpacity}
          />
        ))}
        {renderEyes()}
        {renderMouth()}
      </g>

      {/* Weather micro-effects for expressive moods */}
      {m === "angry" && (
        <path
          d="M59 74L54 83H60L57 90L66 79H60.5L63.5 74Z"
          fill="#FACC15"
          stroke="#CA8A04"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      )}
      {m === "sad" && (
        <path
          d="M61 77C61 77 58 81.5 58 83.5C58 85.2 59.3 86.5 61 86.5C62.7 86.5 64 85.2 64 83.5C64 81.5 61 77 61 77Z"
          fill="#60A5FA"
        />
      )}
    </svg>
  );
}
