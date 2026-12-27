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

export function toSvgPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number
): Point2D {
  if (!svg) return { x: 0, y: 0 };
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
    y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
  };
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

interface AnchorHardwareArtProps {
  context?: KnotVisualContext;
  anchorX: number;
  anchorY: number;
}

/** Draws the real left-side anchor hardware for Wind / Tuck / WetCinch / Snip stages */
export function AnchorHardwareArt({
  context = "hook-eye",
  anchorX,
  anchorY,
}: AnchorHardwareArtProps) {
  if (context === "lure-ring") {
    return (
      <g transform={`translate(${anchorX}, ${anchorY})`}>
        {/* Mini colorful crankbait / minnow lure body */}
        <path
          d="M-18 0 L-36 -18 C-62 -22 -84 -10 -94 0 C-84 12 -62 22 -36 18 Z"
          fill="#22c55e"
          stroke="#14532d"
          strokeWidth="3.5"
        />
        <path
          d="M-36 -16 C-56 -18 -74 -10 -86 -2 L-36 -2 Z"
          fill="#4ade80"
          opacity="0.7"
        />
        <circle cx="-46" cy="-4" r="5.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="-45" cy="-4" r="2.8" fill="#0f172a" />
        {/* Metallic nose ring */}
        <circle cx="0" cy="0" r="17" fill="#ffffff" fillOpacity="0.3" stroke="#334155" strokeWidth="9" />
        <circle cx="0" cy="0" r="17" fill="none" stroke="#e2e8f0" strokeWidth="5" />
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
        {/* Thick blue Shock Leader bent into a U-shape */}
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

  return <FishingHookArt eyeX={anchorX} eyeY={anchorY} orientation="horizontal" />;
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
