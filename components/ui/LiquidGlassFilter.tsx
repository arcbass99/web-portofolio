const makeSvgUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const BEVEL_X_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgb(255,0,0)"/><stop offset="3%" stop-color="rgb(215,0,0)"/><stop offset="7%" stop-color="rgb(156,0,0)"/><stop offset="13%" stop-color="rgb(128,0,0)"/><stop offset="87%" stop-color="rgb(128,0,0)"/><stop offset="93%" stop-color="rgb(100,0,0)"/><stop offset="97%" stop-color="rgb(41,0,0)"/><stop offset="100%" stop-color="rgb(0,0,0)"/></linearGradient></defs><rect width="100" height="100" fill="url(#gx)"/></svg>`,
);

const BEVEL_Y_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="rgb(0,255,0)"/><stop offset="5%" stop-color="rgb(0,215,0)"/><stop offset="11%" stop-color="rgb(0,156,0)"/><stop offset="19%" stop-color="rgb(0,128,0)"/><stop offset="81%" stop-color="rgb(0,128,0)"/><stop offset="89%" stop-color="rgb(0,100,0)"/><stop offset="95%" stop-color="rgb(0,41,0)"/><stop offset="100%" stop-color="rgb(0,0,0)"/></linearGradient></defs><rect width="100" height="100" fill="url(#gy)"/></svg>`,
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
            stdDeviation="0.8"
            result="smoothBevel"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothBevel"
            scale="28"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothBevel"
            scale="32"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothBevel"
            scale="36"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />

          <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rg" />
          <feBlend in="rg" in2="blueOnly" mode="screen" result="chromatic" />
        </filter>
      </defs>
    </svg>
  );
}
