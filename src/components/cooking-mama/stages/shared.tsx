import type { KnotVisualContext, Point2D } from "@/types/game";

export const VIEW_W = 600;
export const VIEW_H = 340;

export const THREAD_WAYPOINTS: Point2D[] = [
  { x: 145, y: 174 },
  { x: 268, y: 168 },
  { x: 382, y: 168 },
  { x: 472, y: 142 },
];

/**
 * Traces the real Improved Clinch lock path:
 * 1) Tag end after the 5 coils
 * 2) Small gap right next to the hook eye ("Celah Dekat Mata Kail")
 * 3) Big locking loop above the coils ("Loop Besar Pengunci")
 */
export const TUCK_WAYPOINTS: Point2D[] = [
  { x: 396, y: 212 },
  { x: 176, y: 152 },
  { x: 306, y: 98 },
];

export const HOOK_BAIT_WAYPOINTS: Point2D[] = [
  { x: 178, y: 172 },
  { x: 296, y: 128 },
  { x: 416, y: 168 },
];

export const WIND_CENTER: Point2D = { x: 300, y: 166 };
export const SNIP_TARGET = { x: 350, minY: 104, maxY: 232, toleranceX: 24 };

/** Converts screen pointer coords to exact SVG viewBox coords (handles fullscreen meet aspect ratios). */
export function toSvgPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number
): Point2D {
  if (!svg) return { x: 0, y: 0 };
  const ctm = svg.getScreenCTM();
  if (ctm) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
    y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
  };
}

interface SmoothRopeSvgProps {
  d: string;
  color?: string;
  width?: number;
}

/** Renders a glossy, shaded 3D curved Bezier fishing line from a Verlet physics path. */
export function SmoothRopeSvg({
  d,
  color = "#f59e0b",
  width = 8.5,
}: SmoothRopeSvgProps) {
  if (!d) return null;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={d}
        stroke="#451a03"
        strokeWidth={width + 3}
        opacity="0.26"
        transform="translate(0, 3.5)"
      />
      <path d={d} stroke="#78350f" strokeWidth={width + 2.2} opacity="0.52" />
      <path d={d} stroke={color} strokeWidth={width} />
      <path
        d={d}
        stroke="#fef9c3"
        strokeWidth={Math.max(1.5, width * 0.28)}
        opacity="0.78"
        transform="translate(0, -1.2)"
      />
    </g>
  );
}

interface RopePathProps {
  points: string;
  color?: string;
  width?: number;
}

/** Renders a shaded 3D fishing line: drop shadow + vibrant core + glossy highlight */
export function RopePath({
  points,
  color = "#f59e0b",
  width = 8,
}: RopePathProps) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline
        points={points}
        stroke="#451a03"
        strokeWidth={width + 3}
        opacity="0.28"
        transform="translate(0, 3)"
      />
      <polyline points={points} stroke="#78350f" strokeWidth={width + 2} opacity="0.55" />
      <polyline points={points} stroke={color} strokeWidth={width} />
      <polyline
        points={points}
        stroke="#fef9c3"
        strokeWidth={Math.max(1.5, width * 0.28)}
        opacity="0.72"
        transform="translate(0, -1.2)"
      />
    </g>
  );
}

interface GhostHandCueProps {
  x: number;
  y: number;
}

/** Friendly animated pointing badge showing beginners exactly which node to tap next */
export function GhostHandCue({ x, y }: GhostHandCueProps) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <g className="animate-hand-bob">
        <circle cx="0" cy="0" r="18" fill="#ffffff" stroke="#f59e0b" strokeWidth="3" />
        <text x="0" y="6" textAnchor="middle" fontSize="18">
          👆
        </text>
      </g>
    </g>
  );
}

interface CalloutPillProps {
  x: number;
  y: number;
  text: string;
  bg?: string;
  border?: string;
  textColor?: string;
  fontSize?: number;
}

/** Crisp SVG callout pill with auto-sized width so labels never clip or crowd */
export function CalloutPill({
  x,
  y,
  text,
  bg = "#0f172a",
  border = "#ffffff",
  textColor = "#ffffff",
  fontSize = 11,
}: CalloutPillProps) {
  const width = Math.max(76, text.length * (fontSize * 0.62) + 20);
  const height = fontSize + 12;
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={bg}
        fillOpacity="0.93"
        stroke={border}
        strokeWidth="2"
      />
      <text
        x="0"
        y={fontSize * 0.36}
        textAnchor="middle"
        fill={textColor}
        fontSize={fontSize}
        fontWeight="800"
      >
        {text}
      </text>
    </g>
  );
}

interface FishingHookArtProps {
  eyeX: number;
  eyeY: number;
  orientation?: "vertical" | "horizontal";
  scale?: number;
}

/**
 * Cel-shaded metallic fishing hook with clearly visible Eye (Mata Kail),
 * Shank (Batang Kail), Bend, Sharp Point, and Barb.
 */
export function FishingHookArt({
  eyeX,
  eyeY,
  orientation = "vertical",
  scale = 1,
}: FishingHookArtProps) {
  return (
    <g transform={`translate(${eyeX}, ${eyeY}) scale(${scale})`}>
      <defs>
        <linearGradient id="hookSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor="#cbd5e1" />
          <stop offset="78%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {orientation === "vertical" ? (
        <g>
          {/* Hook shank + bend + barb (starts directly below the eye) */}
          <path
            d="M0 32 L0 90 C0 128 -56 128 -56 90 L-56 76 L-44 86"
            fill="none"
            stroke="#1e293b"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 32 L0 90 C0 128 -56 128 -56 90 L-56 76 L-44 86"
            fill="none"
            stroke="url(#hookSteel)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Eye (Mata Kail) centered at (0,0) */}
          <circle cx="0" cy="0" r="32" fill="#ffffff" fillOpacity="0.32" stroke="#1e293b" strokeWidth="15" />
          <circle cx="0" cy="0" r="32" fill="none" stroke="url(#hookSteel)" strokeWidth="9" />
          <circle cx="-11" cy="-21" r="3.5" fill="#ffffff" opacity="0.85" />
        </g>
      ) : (
        <g>
          {/* Horizontal hook pointing LEFT away from the knot eye */}
          <path
            d="M-18 0 L-52 0 C-78 0 -78 44 -52 44 L-38 44 L-48 34"
            fill="none"
            stroke="#1e293b"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-18 0 L-52 0 C-78 0 -78 44 -52 44 L-38 44 L-48 34"
            fill="none"
            stroke="url(#hookSteel)"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Eye centered at (0,0) */}
          <circle cx="0" cy="0" r="18" fill="#ffffff" fillOpacity="0.35" stroke="#1e293b" strokeWidth="10" />
          <circle cx="0" cy="0" r="18" fill="none" stroke="url(#hookSteel)" strokeWidth="6" />
          <circle cx="-6" cy="-12" r="2.2" fill="#ffffff" opacity="0.85" />
        </g>
      )}
    </g>
  );
}

// Exact measured normalized ring/eye centers from transparent sprite cutouts
export const HOOK_SPRITE = {
  src: "/assets/sprite-hook.png",
  eyeNormX: 0.6011,
  eyeNormY: 0.2065,
};

export const LURE_SPRITE = {
  src: "/assets/sprite-lure.png",
  ringNormX: 0.8649,
  ringNormY: 0.4939,
};

/** Back layer of the hand-painted steel hook (shank + left/back rim of Mata Kail) behind the feeding rope. */
export function FishingHookVerticalBack({ eyeX, eyeY }: { eyeX: number; eyeY: number }) {
  const size = 200;
  const imgX = eyeX - HOOK_SPRITE.eyeNormX * size;
  const imgY = eyeY - HOOK_SPRITE.eyeNormY * size;
  return (
    <g className="pointer-events-none">
      <image
        href={HOOK_SPRITE.src}
        x={imgX}
        y={imgY}
        width={size}
        height={size}
        style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.28))" }}
      />
    </g>
  );
}

/** Front right-side rim of the hand-painted hook eye rendered ON TOP of the feeding rope for real pass-through depth. */
export function FishingHookVerticalFront({ eyeX, eyeY }: { eyeX: number; eyeY: number }) {
  const size = 200;
  const imgX = eyeX - HOOK_SPRITE.eyeNormX * size;
  const imgY = eyeY - HOOK_SPRITE.eyeNormY * size;
  const clipId = `hook-eye-front-${Math.round(eyeX)}-${Math.round(eyeY)}`;
  return (
    <g className="pointer-events-none">
      <defs>
        <clipPath id={clipId}>
          <rect x={eyeX + 1} y={eyeY - 26} width={30} height={52} />
        </clipPath>
      </defs>
      <image
        href={HOOK_SPRITE.src}
        x={imgX}
        y={imgY}
        width={size}
        height={size}
        clipPath={`url(#${clipId})`}
      />
    </g>
  );
}

interface AnchorHardwareArtProps {
  context?: KnotVisualContext;
  anchorX: number;
  anchorY: number;
}

/** Draws the real hand-painted left-side anchor hardware for Wind / Tuck / WetCinch / Snip stages */
export function AnchorHardwareArt({
  context = "hook-eye",
  anchorX,
  anchorY,
}: AnchorHardwareArtProps) {
  if (context === "lure-ring") {
    const size = 148;
    return (
      <g className="pointer-events-none">
        <image
          href={LURE_SPRITE.src}
          x={anchorX - LURE_SPRITE.ringNormX * size}
          y={anchorY - LURE_SPRITE.ringNormY * size}
          width={size}
          height={size}
          style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.26))" }}
        />
      </g>
    );
  }

  if (context === "mid-line") {
    return (
      <g transform={`translate(${anchorX}, ${anchorY})`}>
        <path
          d="M-72 0 C-56 -32 -12 -32 0 0 C-12 32 -56 32 -72 0 Z"
          fill="#0ea5e9"
          fillOpacity="0.16"
          stroke="#0284c7"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path
          d="M-72 0 C-56 -32 -12 -32 0 0"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="2"
        />
      </g>
    );
  }

  if (context === "pe-leader") {
    return (
      <g transform={`translate(${anchorX}, ${anchorY})`}>
        <path
          d="M-72 -18 L-10 -18 C12 -18 12 18 -10 18 L-72 18"
          fill="none"
          stroke="#0369a1"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M-72 -18 L-10 -18 C12 -18 12 18 -10 18 L-72 18"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
    );
  }

  // Hand-painted steel J-hook rotated +90deg clockwise so shank extends LEFT from Mata Kail at (anchorX, anchorY)
  const size = 156;
  return (
    <g transform={`rotate(90 ${anchorX} ${anchorY})`} className="pointer-events-none">
      <image
        href={HOOK_SPRITE.src}
        x={anchorX - HOOK_SPRITE.eyeNormX * size}
        y={anchorY - HOOK_SPRITE.eyeNormY * size}
        width={size}
        height={size}
        style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.28))" }}
      />
    </g>
  );
}

/**
 * Full hand-painted anchor hardware for ContinuousKnotStage positioned comfortably inside the mat
 * (`anchorX = 152, anchorY = 172`), rendered BEHIND the threading Verlet rope.
 */
export function AnchorHardwareBack({
  context = "hook-eye",
  anchorX,
  anchorY,
}: AnchorHardwareArtProps) {
  if (context === "lure-ring") {
    const size = 160;
    return (
      <g className="pointer-events-none">
        <image
          href={LURE_SPRITE.src}
          x={anchorX - LURE_SPRITE.ringNormX * size}
          y={anchorY - LURE_SPRITE.ringNormY * size}
          width={size}
          height={size}
          style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.28))" }}
        />
      </g>
    );
  }
  if (context === "mid-line" || context === "pe-leader") {
    return <AnchorHardwareArt context={context} anchorX={anchorX} anchorY={anchorY} />;
  }
  const size = 164;
  return (
    <g transform={`rotate(90 ${anchorX} ${anchorY})`} className="pointer-events-none">
      <image
        href={HOOK_SPRITE.src}
        x={anchorX - HOOK_SPRITE.eyeNormX * size}
        y={anchorY - HOOK_SPRITE.eyeNormY * size}
        width={size}
        height={size}
        style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.28))" }}
      />
    </g>
  );
}

/**
 * Clipped FRONT rim of the hand-painted Mata Kail / silver nose ring rendered ON TOP
 * of the threading rope so the line visibly passes THROUGH the hole across ALL 5 steps!
 */
export function AnchorHardwareEyeFront({
  context = "hook-eye",
  anchorX,
  anchorY,
}: AnchorHardwareArtProps) {
  const clipId = `anchor-eye-front-${context}-${Math.round(anchorX)}-${Math.round(anchorY)}`;
  if (context === "lure-ring") {
    const size = 160;
    return (
      <g className="pointer-events-none">
        <defs>
          <clipPath id={clipId}>
            <rect x={anchorX - 20} y={anchorY + 1} width={40} height={24} />
          </clipPath>
        </defs>
        <image
          href={LURE_SPRITE.src}
          x={anchorX - LURE_SPRITE.ringNormX * size}
          y={anchorY - LURE_SPRITE.ringNormY * size}
          width={size}
          height={size}
          clipPath={`url(#${clipId})`}
        />
      </g>
    );
  }
  if (context === "mid-line" || context === "pe-leader") {
    return null;
  }
  const size = 164;
  return (
    <g className="pointer-events-none">
      <defs>
        <clipPath id={clipId}>
          {/* Bottom front arc of the horizontally-oriented hook eye */}
          <rect x={anchorX - 22} y={anchorY + 1} width={44} height={24} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g transform={`rotate(90 ${anchorX} ${anchorY})`}>
          <image
            href={HOOK_SPRITE.src}
            x={anchorX - HOOK_SPRITE.eyeNormX * size}
            y={anchorY - HOOK_SPRITE.eyeNormY * size}
            width={size}
            height={size}
          />
        </g>
      </g>
    </g>
  );
}

export function getAnchorLabel(context?: KnotVisualContext): string {
  switch (context) {
    case "lure-ring":
      return "Cincin Lure";
    case "mid-line":
      return "Lipatan Senar";
    case "pe-leader":
      return "Leader U (Biru)";
    default:
      return "Mata Kail";
  }
}
