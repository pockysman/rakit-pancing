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
