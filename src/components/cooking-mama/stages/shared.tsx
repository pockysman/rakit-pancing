import type { Point2D } from "@/types/game";

export const VIEW_W = 600;
export const VIEW_H = 340;

export const THREAD_WAYPOINTS: Point2D[] = [
  { x: 145, y: 174 },
  { x: 268, y: 168 },
  { x: 382, y: 168 },
  { x: 472, y: 142 },
];

export const TUCK_WAYPOINTS: Point2D[] = [
  { x: 180, y: 212 },
  { x: 300, y: 108 },
  { x: 432, y: 196 },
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
