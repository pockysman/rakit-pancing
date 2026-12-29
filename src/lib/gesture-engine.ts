import type { CoachMood, Point2D, StepGradeLabel, WindState } from "@/types/game";

export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function advanceWaypoints(
  currentIdx: number,
  point: Point2D,
  waypoints: Point2D[],
  hitRadius = 38
): { nextIdx: number; advanced: boolean; completed: boolean } {
  if (waypoints.length === 0) {
    return { nextIdx: 0, advanced: false, completed: true };
  }
  if (currentIdx >= waypoints.length) {
    return { nextIdx: waypoints.length, advanced: false, completed: true };
  }

  const target = waypoints[currentIdx];
  if (distance(point, target) <= hitRadius) {
    const nextIdx = currentIdx + 1;
    return {
      nextIdx,
      advanced: true,
      completed: nextIdx >= waypoints.length,
    };
  }

  return {
    nextIdx: currentIdx,
    advanced: false,
    completed: false,
  };
}

export function computeAngleDelta(prevAngle: number, nextAngle: number): number {
  let delta = nextAngle - prevAngle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function createInitialWindState(): WindState {
  return {
    accumulatedRad: 0,
    lastAngle: null,
    direction: 0,
  };
}

export function accumulateWindProgress(
  state: WindState,
  center: Point2D,
  point: Point2D,
  targetTurns: number,
  minRadius = 18
): {
  nextState: WindState;
  turnsCompleted: number;
  turnedUp: boolean;
  completed: boolean;
  progressRatio: number;
} {
  const safeTurns = Math.max(1, targetTurns);
  const fullTargetRad = safeTurns * Math.PI * 2;
  const radius = distance(center, point);

  if (radius < minRadius) {
    return {
      nextState: state,
      turnsCompleted: Math.min(
        safeTurns,
        Math.floor(state.accumulatedRad / (Math.PI * 2))
      ),
      turnedUp: false,
      completed: state.accumulatedRad >= fullTargetRad,
      progressRatio: Math.min(1, state.accumulatedRad / fullTargetRad),
    };
  }

  const angle = Math.atan2(point.y - center.y, point.x - center.x);
  if (state.lastAngle === null) {
    return {
      nextState: {
        ...state,
        lastAngle: angle,
      },
      turnsCompleted: Math.min(
        safeTurns,
        Math.floor(state.accumulatedRad / (Math.PI * 2))
      ),
      turnedUp: false,
      completed: state.accumulatedRad >= fullTargetRad,
      progressRatio: Math.min(1, state.accumulatedRad / fullTargetRad),
    };
  }

  const rawDelta = computeAngleDelta(state.lastAngle, angle);
  // Ignore tiny jitter or huge jumps.
  if (Math.abs(rawDelta) < 0.015 || Math.abs(rawDelta) > Math.PI * 0.9) {
    return {
      nextState: { ...state, lastAngle: angle },
      turnsCompleted: Math.min(
        safeTurns,
        Math.floor(state.accumulatedRad / (Math.PI * 2))
      ),
      turnedUp: false,
      completed: state.accumulatedRad >= fullTargetRad,
      progressRatio: Math.min(1, state.accumulatedRad / fullTargetRad),
    };
  }

  const direction: 1 | -1 =
    state.direction !== 0 ? state.direction : rawDelta >= 0 ? 1 : -1;
  const signedProgress = rawDelta * direction;
  const nextAccum =
    signedProgress > 0
      ? Math.min(fullTargetRad, state.accumulatedRad + signedProgress)
      : state.accumulatedRad;

  const prevWhole = Math.floor(state.accumulatedRad / (Math.PI * 2) + 1e-6);
  const nextWhole = Math.min(
    safeTurns,
    Math.floor(nextAccum / (Math.PI * 2) + 1e-6)
  );

  return {
    nextState: {
      accumulatedRad: nextAccum,
      lastAngle: angle,
      direction,
    },
    turnsCompleted: nextWhole,
    turnedUp: nextWhole > prevWhole,
    completed: nextAccum >= fullTargetRad - 0.08,
    progressRatio: Math.min(1, nextAccum / fullTargetRad),
  };
}

export function evaluateTensionZone(
  tension: number
): "too-loose" | "good" | "perfect" | "too-tight" {
  if (tension > 95) return "too-tight";
  if (tension >= 72 && tension <= 88) return "perfect";
  if (tension >= 60 && tension <= 95) return "good";
  return "too-loose";
}

export function checkSnipCut(
  prev: Point2D | null,
  curr: Point2D,
  target: { x: number; minY: number; maxY: number; toleranceX?: number }
): boolean {
  const tol = target.toleranceX ?? 20;
  const currInY = curr.y >= target.minY && curr.y <= target.maxY;

  if (currInY && Math.abs(curr.x - target.x) <= tol) {
    return true;
  }

  if (prev) {
    const prevSide = prev.x - target.x;
    const currSide = curr.x - target.x;
    const crossedX =
      (prevSide < 0 && currSide > 0) || (prevSide > 0 && currSide < 0);
    if (crossedX) {
      const t = (target.x - prev.x) / (curr.x - prev.x);
      const yAtCross = prev.y + (curr.y - prev.y) * t;
      if (yAtCross >= target.minY && yAtCross <= target.maxY) {
        return true;
      }
    }
  }

  return false;
}

export function gradeStep(
  mistakes: number,
  timedOut: boolean,
  zone?: "good" | "perfect"
): { label: StepGradeLabel; score: 100 | 80 | 60; mood: CoachMood } {
  if (timedOut || mistakes >= 2) {
    return { label: "CUKUP", score: 60, mood: "encourage" };
  }
  if (mistakes === 0 && zone !== "good") {
    return { label: "SEMPURNA!", score: 100, mood: "celebrate" };
  }
  return { label: "BAGUS!", score: 80, mood: "happy" };
}

export function calculateMedal(scores: number[]): {
  medal: "gold" | "silver" | "bronze";
  stars: 1 | 2 | 3;
  averageScore: number;
  title: string;
} {
  if (scores.length === 0) {
    return {
      medal: "bronze",
      stars: 1,
      averageScore: 0,
      title: "Medali Perunggu",
    };
  }
  const avg = Math.round(
    scores.reduce((sum, score) => sum + score, 0) / scores.length
  );
  if (avg >= 90) {
    return {
      medal: "gold",
      stars: 3,
      averageScore: avg,
      title: "Medali Emas!",
    };
  }
  if (avg >= 75) {
    return {
      medal: "silver",
      stars: 2,
      averageScore: avg,
      title: "Medali Perak!",
    };
  }
  return {
    medal: "bronze",
    stars: 1,
    averageScore: avg,
    title: "Medali Perunggu",
  };
}

/** Interpolates a point along a polyline for continuous progress in [0, waypoints.length - 1]. */
export function samplePointOnPath(
  waypoints: Point2D[],
  progress: number
): Point2D {
  if (waypoints.length === 0) return { x: 0, y: 0 };
  if (waypoints.length === 1) return waypoints[0];
  const maxProg = waypoints.length - 1;
  const clamped = Math.max(0, Math.min(maxProg, progress));
  const seg = Math.min(maxProg - 1, Math.floor(clamped));
  const t = clamped - seg;
  const a = waypoints[seg];
  const b = waypoints[seg + 1];
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

/** Returns polyline vertices from start up to continuous progress so SVG draws a smoothly feeding rope. */
export function samplePolylineUpTo(
  waypoints: Point2D[],
  progress: number
): Point2D[] {
  if (waypoints.length === 0) return [];
  if (waypoints.length === 1) return [waypoints[0]];
  const maxProg = waypoints.length - 1;
  const clamped = Math.max(0, Math.min(maxProg, progress));
  const whole = Math.floor(clamped);
  const head = samplePointOnPath(waypoints, clamped);
  const pts = waypoints.slice(0, whole + 1);
  const last = pts[pts.length - 1];
  if (!last || distance(last, head) > 0.5) {
    pts.push(head);
  }
  return pts;
}

/**
 * Projects a pointer position onto the active segment of waypoints and advances
 * forward smoothly without allowing instant teleporting across the whole path.
 */
export function projectProgressAlongPath(
  waypoints: Point2D[],
  currentProgress: number,
  pointer: Point2D,
  maxCorridor = 88,
  maxJump = 0.72
): {
  progress: number;
  point: Point2D;
  advanced: boolean;
  completed: boolean;
} {
  if (waypoints.length <= 1) {
    const pt = waypoints[0] ?? { x: 0, y: 0 };
    return { progress: 0, point: pt, advanced: false, completed: true };
  }

  const maxProg = waypoints.length - 1;
  const clampedCurr = Math.max(0, Math.min(maxProg, currentProgress));
  if (clampedCurr >= maxProg - 0.04) {
    return {
      progress: maxProg,
      point: waypoints[maxProg],
      advanced: false,
      completed: true,
    };
  }

  const baseSeg = Math.min(maxProg - 1, Math.floor(clampedCurr));
  const candidateSegs = [baseSeg];
  if (clampedCurr - baseSeg >= 0.82 && baseSeg + 1 < maxProg) {
    candidateSegs.push(baseSeg + 1);
  }

  let bestCandidate = clampedCurr;
  let bestDist = Infinity;

  for (const seg of candidateSegs) {
    const a = waypoints[seg];
    const b = waypoints[seg + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    const rawT =
      lenSq > 0 ? ((pointer.x - a.x) * dx + (pointer.y - a.y) * dy) / lenSq : 0;
    const t = Math.max(0, Math.min(1, rawT));
    const proj = { x: a.x + dx * t, y: a.y + dy * t };
    const d = distance(pointer, proj);
    const segProgress = seg + t;

    if (d <= maxCorridor && segProgress > clampedCurr && segProgress - clampedCurr <= maxJump) {
      if (d < bestDist) {
        bestDist = d;
        bestCandidate = segProgress;
      }
    }
  }

  const completed = bestCandidate >= maxProg - 0.04;
  const finalProgress = completed ? maxProg : bestCandidate;
  return {
    progress: finalProgress,
    point: samplePointOnPath(waypoints, finalProgress),
    advanced: finalProgress > clampedCurr + 1e-4,
    completed,
  };
}

/** Smoothly oscillates tension between min and max using a cosine ease-in/out wave. */
export function computeOscillatingTension(
  elapsedMs: number,
  min = 10,
  max = 98,
  cycleMs = 2600
): number {
  const safeCycle = Math.max(200, cycleMs);
  const phase = (Math.max(0, elapsedMs) / safeCycle) * Math.PI * 2;
  const norm = (1 - Math.cos(phase)) / 2;
  return Math.round(min + (max - min) * norm);
}
