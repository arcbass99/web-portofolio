const makeSvgUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Strictly monotonic gradients (0 -> 128 -> 255) so pixels compress smoothly
// at the rim without folding back or duplicating upside-down text.
const BEVEL_X_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgb(0,0,0)"/><stop offset="4%" stop-color="rgb(42,0,0)"/><stop offset="9%" stop-color="rgb(96,0,0)"/><stop offset="15%" stop-color="rgb(128,0,0)"/><stop offset="85%" stop-color="rgb(128,0,0)"/><stop offset="91%" stop-color="rgb(160,0,0)"/><stop offset="96%" stop-color="rgb(214,0,0)"/><stop offset="100%" stop-color="rgb(255,0,0)"/></linearGradient></defs><rect width="100" height="100" fill="url(#gx)"/></svg>`,
);

const BEVEL_Y_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="rgb(0,0,0)"/><stop offset="6%" stop-color="rgb(0,42,0)"/><stop offset="14%" stop-color="rgb(0,96,0)"/><stop offset="24%" stop-color="rgb(0,128,0)"/><stop offset="76%" stop-color="rgb(0,128,0)"/><stop offset="86%" stop-color="rgb(0,160,0)"/><stop offset="94%" stop-color="rgb(0,214,0)"/><stop offset="100%" stop-color="rgb(0,255,0)"/></linearGradient></defs><rect width="100" height="100" fill="url(#gy)"/></svg>`,
);

export function LiquidGlassFilter() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 opacity-0"
    >
      <defs>
        <filter
          id="apple-liquid-refraction"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          filterUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={BEVEL_X_URI}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="bevelX"
          />
          <feImage
            href={BEVEL_Y_URI}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="bevelY"
          />
          <feComposite
            in="bevelX"
            in2="bevelY"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="1"
            k4="0"
            result="bevelMap"
          />
          <feGaussianBlur
            in="bevelMap"
            stdDeviation="1"
            result="smoothBevel"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothBevel"
            scale="22"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
