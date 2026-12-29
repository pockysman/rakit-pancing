import type { Point2D } from "@/types/game";

export interface RopeNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned?: boolean;
}

export interface CircleObstacle {
  x: number;
  y: number;
  r: number;
}

export interface GuidePin {
  index: number;
  x: number;
  y: number;
  strength?: number;
}

export interface RopeBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface RopeSimOptions {
  segmentLength: number;
  gravity?: number;
  damping?: number;
  bendingStiffness?: number;
  iterations?: number;
  grab?: { index: number; x: number; y: number } | null;
  obstacles?: CircleObstacle[];
  guidePins?: GuidePin[];
  bounds?: RopeBounds;
}

const DEFAULT_BOUNDS: RopeBounds = {
  minX: 16,
  maxX: 584,
  minY: 16,
  maxY: 324,
};

/** Creates an evenly spaced chain of Verlet rope nodes with zero initial velocity. */
export function createRope(
  start: Point2D,
  end: Point2D,
  count: number,
  pinStart = true
): RopeNode[] {
  const safeCount = Math.max(2, count);
  const nodes: RopeNode[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    const t = i / (safeCount - 1);
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t;
    nodes.push({
      x,
      y,
      oldX: x,
      oldY: y,
      pinned: pinStart && i === 0,
    });
  }
  return nodes;
}

/**
 * Advances a 2D Verlet fishing-line simulation by one fixed step:
 * 1) Velocity integration + gravity
 * 2) Soft nylon bending elasticity
 * 3) Iterative distance, grab, guide-pin, obstacle, and boundary constraints
 */
export function stepRopePhysics(nodes: RopeNode[], options: RopeSimOptions): void {
  const n = nodes.length;
  if (n < 2) return;

  const {
    segmentLength,
    gravity = 0.28,
    damping = 0.982,
    bendingStiffness = 0.11,
    iterations = 12,
    grab = null,
    obstacles = [],
    guidePins = [],
    bounds = DEFAULT_BOUNDS,
  } = options;

  // 1) Verlet integration
  for (let i = 0; i < n; i += 1) {
    const node = nodes[i];
    if (node.pinned) continue;
    if (grab && grab.index === i) {
      node.oldX = node.x;
      node.oldY = node.y;
      node.x = grab.x;
      node.y = grab.y;
      continue;
    }
    const vx = (node.x - node.oldX) * damping;
    const vy = (node.y - node.oldY) * damping;
    node.oldX = node.x;
    node.oldY = node.y;
    node.x += Math.max(-18, Math.min(18, vx));
    node.y += Math.max(-18, Math.min(18, vy)) + gravity;
  }

  // 2) Gentle monofilament bending stiffness (smooth curves instead of sharp kinks)
  if (bendingStiffness > 0 && n >= 3) {
    for (let i = 1; i < n - 1; i += 1) {
      const node = nodes[i];
      if (node.pinned || (grab && grab.index === i)) continue;
      const prev = nodes[i - 1];
      const next = nodes[i + 1];
      const midX = (prev.x + next.x) * 0.5;
      const midY = (prev.y + next.y) * 0.5;
      node.x += (midX - node.x) * bendingStiffness;
      node.y += (midY - node.y) * bendingStiffness;
    }
  }

  // 3) Iterative constraint solver
  for (let iter = 0; iter < iterations; iter += 1) {
    if (grab && grab.index >= 0 && grab.index < n && !nodes[grab.index].pinned) {
      nodes[grab.index].x = grab.x;
      nodes[grab.index].y = grab.y;
    }

    // Distance constraints between consecutive nodes
    for (let i = 0; i < n - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - segmentLength) / dist;

      const aFixed = Boolean(a.pinned) || (grab !== null && grab.index === i);
      const bFixed = Boolean(b.pinned) || (grab !== null && grab.index === i + 1);

      if (aFixed && bFixed) continue;
      if (aFixed) {
        b.x -= dx * diff;
        b.y -= dy * diff;
      } else if (bFixed) {
        a.x += dx * diff;
        a.y += dy * diff;
      } else {
        a.x += dx * diff * 0.5;
        a.y += dy * diff * 0.5;
        b.x -= dx * diff * 0.5;
        b.y -= dy * diff * 0.5;
      }
    }

    // Soft guide pins (e.g. eye/gap center so threaded line slides through smoothly)
    for (const gp of guidePins) {
      if (gp.index < 0 || gp.index >= n) continue;
      const node = nodes[gp.index];
      if (node.pinned || (grab && grab.index === gp.index)) continue;
      const s = gp.strength ?? 0.55;
      node.x += (gp.x - node.x) * s;
      node.y += (gp.y - node.y) * s;
    }

    // Circle obstacle deflection (hook rims, shank, lure nose ring)
    for (const obs of obstacles) {
      for (let i = 0; i < n; i += 1) {
        const node = nodes[i];
        if (node.pinned) continue;
        const dx = node.x - obs.x;
        const dy = node.y - obs.y;
        const dist = Math.hypot(dx, dy);
        if (dist < obs.r) {
          if (dist < 0.0001) {
            node.y = obs.y - obs.r;
          } else {
            const push = (obs.r - dist) / dist;
            node.x += dx * push;
            node.y += dy * push;
          }
        }
      }
    }

    // Keep rope inside stage bounds
    for (let i = 0; i < n; i += 1) {
      const node = nodes[i];
      if (node.pinned) continue;
      if (node.x < bounds.minX) node.x = bounds.minX;
      if (node.x > bounds.maxX) node.x = bounds.maxX;
      if (node.y < bounds.minY) node.y = bounds.minY;
      if (node.y > bounds.maxY) node.y = bounds.maxY;
    }
  }
}

/** Converts Verlet rope nodes into a smooth quadratic Bezier SVG path string. */
export function buildSmoothRopePath(nodes: Point2D[]): string {
  if (nodes.length === 0) return "";
  if (nodes.length === 1) return `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  if (nodes.length === 2) {
    return `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)} L ${nodes[1].x.toFixed(1)} ${nodes[1].y.toFixed(1)}`;
  }

  let d = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  for (let i = 1; i < nodes.length - 1; i += 1) {
    const midX = (nodes[i].x + nodes[i + 1].x) * 0.5;
    const midY = (nodes[i].y + nodes[i + 1].y) * 0.5;
    d += ` Q ${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = nodes[nodes.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Finds the best grabbable rope node near pointer.
 * Prioritizes the tip so threading/tucking feels effortless, while allowing grabbing any body segment to bend it.
 */
export function findClosestRopeNode(
  nodes: RopeNode[],
  pt: Point2D,
  maxDist = 52
): number {
  if (nodes.length < 2) return -1;
  const tipIdx = nodes.length - 1;
  const tip = nodes[tipIdx];
  if (!tip.pinned && Math.hypot(pt.x - tip.x, pt.y - tip.y) <= maxDist) {
    return tipIdx;
  }

  let bestIdx = -1;
  let bestDist = maxDist;
  const startIdx = Math.min(2, tipIdx);
  for (let i = startIdx; i < nodes.length; i += 1) {
    if (nodes[i].pinned) continue;
    const d = Math.hypot(pt.x - nodes[i].x, pt.y - nodes[i].y);
    if (d <= bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/** Finds the interior rope node currently closest to a target point (useful for dynamic eye/gap GuidePins). */
export function findNearestNodeIndex(
  nodes: Point2D[],
  target: Point2D,
  minIdx = 1,
  maxIdx?: number
): number {
  const end = maxIdx ?? nodes.length - 2;
  if (nodes.length < 3 || minIdx > end) return -1;
  let bestIdx = minIdx;
  let bestDist = Infinity;
  for (let i = minIdx; i <= end; i += 1) {
    const d = Math.hypot(nodes[i].x - target.x, nodes[i].y - target.y);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/** Splits a rope into an anchored left stub and a free-falling severed right piece. */
export function splitRopeAtIndex(
  nodes: RopeNode[],
  splitIdx: number
): { left: RopeNode[]; right: RopeNode[] } {
  const clamped = Math.max(1, Math.min(nodes.length - 2, splitIdx));
  const left = nodes.slice(0, clamped + 1).map((node, i) => ({
    ...node,
    pinned: i === 0 || Boolean(node.pinned),
  }));
  const right = nodes.slice(clamped + 1).map((node, i) => ({
    x: node.x + 6,
    y: node.y,
    oldX: node.x + 4 - Math.min(2, i * 0.12),
    oldY: node.y - 1.4 - (i === 0 ? 1.1 : 0.2),
    pinned: false,
  }));
  return { left, right };
}

/** Applies a directional impulse to unpinned nodes within radius (for splashes or scissor brush). */
export function applyRopeImpulse(
  nodes: RopeNode[],
  centerX: number,
  centerY: number,
  radius: number,
  fx: number,
  fy: number
): void {
  const r = Math.max(1, radius);
  for (const node of nodes) {
    if (node.pinned) continue;
    const d = Math.hypot(node.x - centerX, node.y - centerY);
    if (d <= r) {
      const falloff = 1 - d / r;
      node.oldX -= fx * falloff;
      node.oldY -= fy * falloff;
    }
  }
}

export interface SpringState {
  value: number;
  vel: number;
}

/** Damped harmonic spring step used for rocking hooks and elastic coil cinch recoil. */
export function stepSpring1D(
  state: SpringState,
  target: number,
  stiffness = 0.14,
  damping = 0.82
): void {
  const force = (target - state.value) * stiffness;
  state.vel = (state.vel + force) * damping;
  state.value += state.vel;
}

export interface HelixWrapOptions {
  startX: number;
  centerY: number;
  turnsProgress: number;
  spacing: number;
  radiusY?: number;
  stretchAmp?: number;
  wobblePhase?: number;
  pitchX?: number;
}

/**
 * Generates continuous 3D diagonal helical coil SVG paths split into
 * `backPaths` (behind main line) and `frontPaths` (in front of main line),
 * plus the live `attachPoint` where the free Verlet orange tail connects seamlessly.
 */
export function buildHelixWrapSegments(options: HelixWrapOptions): {
  backPaths: string[];
  frontPaths: string[];
  attachPoint: Point2D;
  attachIsFront: boolean;
} {
  const {
    startX,
    centerY,
    turnsProgress,
    spacing,
    radiusY = 22,
    stretchAmp = 0,
    wobblePhase = 0,
    pitchX = 6.5,
  } = options;

  const clampedTurns = Math.max(0, turnsProgress);
  if (clampedTurns < 0.02) {
    return {
      backPaths: [],
      frontPaths: [],
      attachPoint: { x: startX, y: centerY - radiusY * 0.25 },
      attachIsFront: true,
    };
  }

  const maxTheta = clampedTurns * Math.PI * 2;
  const step = Math.PI / 14;
  const backPaths: string[] = [];
  const frontPaths: string[] = [];

  const samples: { x: number; y: number; front: boolean }[] = [];
  for (let theta = 0; theta <= maxTheta + 0.0001; theta += step) {
    const t = Math.min(theta, maxTheta);
    const u = t / (Math.PI * 2);
    // Elastic newest-turn flare so each wrap breathes organically before settling tight
    const distFromHead = Math.max(0, clampedTurns - u);
    const freshFactor = Math.exp(-distFromHead * 2.8);
    const extraR = stretchAmp * freshFactor * (1 + 0.16 * Math.sin(wobblePhase));

    const x = startX + u * spacing + Math.cos(t) * pitchX;
    const y = centerY + Math.sin(t - Math.PI * 0.5) * (radiusY + extraR);
    const front = Math.sin(t) >= 0;
    samples.push({ x, y, front });
    if (t >= maxTheta) break;
  }

  let runPts: Point2D[] = [];
  let runFront = samples[0].front;

  for (let i = 0; i < samples.length; i += 1) {
    const s = samples[i];
    if (i === 0) {
      runPts = [{ x: s.x, y: s.y }];
      runFront = s.front;
      continue;
    }

    if (s.front === runFront) {
      runPts.push({ x: s.x, y: s.y });
    } else {
      // Share crossing point so back & front arcs join seamlessly across the blue main line
      const prev = samples[i - 1];
      const mid = { x: (prev.x + s.x) * 0.5, y: (prev.y + s.y) * 0.5 };
      runPts.push(mid);
      const pathStr = buildSmoothRopePath(runPts);
      if (runFront) frontPaths.push(pathStr);
      else backPaths.push(pathStr);

      runFront = s.front;
      runPts = [mid, { x: s.x, y: s.y }];
    }
  }

  if (runPts.length >= 2) {
    const pathStr = buildSmoothRopePath(runPts);
    if (runFront) frontPaths.push(pathStr);
    else backPaths.push(pathStr);
  }

  const last = samples[samples.length - 1];
  return {
    backPaths,
    frontPaths,
    attachPoint: { x: last.x, y: last.y },
    attachIsFront: last.front,
  };
}
