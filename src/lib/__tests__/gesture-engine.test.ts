import { describe, expect, it } from "vitest";
import { COMPONENTS } from "@/data/components";
import { DOJO_KNOT_STEPS, RIG_CRAFT_STEPS } from "@/data/craft-steps";
import { KNOT_LIST } from "@/data/knots";
import { RIGS } from "@/data/rigs";
import {
  accumulateWindProgress,
  advanceWaypoints,
  calculateMedal,
  checkSnipCut,
  computeAngleDelta,
  computeOscillatingTension,
  createInitialWindState,
  evaluateTensionZone,
  gradeStep,
  projectProgressAlongPath,
  samplePointOnPath,
  samplePolylineUpTo,
} from "@/lib/gesture-engine";
import {
  DEFAULT_PROGRESS,
  recordDojoCompletion,
  recordRigCraftCompletion,
} from "@/lib/storage";
import type { GameProgress } from "@/types/game";

describe("craft steps data integrity", () => {
  it("provides 5 valid hands-on steps for every rig", () => {
    for (const rig of RIGS) {
      const steps = RIG_CRAFT_STEPS[rig.id];
      expect(steps, `missing craft steps for ${rig.id}`).toBeDefined();
      expect(steps).toHaveLength(5);
      for (const step of steps) {
        expect(COMPONENTS[step.componentId], `missing component ${step.componentId}`).toBeDefined();
        expect(step.title.length).toBeGreaterThan(2);
        expect(step.coachCue.length).toBeGreaterThan(5);
        expect(step.timerSeconds).toBeGreaterThanOrEqual(10);
        if (step.type === "wind") {
          expect(step.targetTurns).toBeGreaterThanOrEqual(3);
        }
        if (step.type === "attach") {
          expect(step.attachVariant).toBeDefined();
        }
      }
    }
  });

  it("provides 5 complete tying steps for all 4 dojo knots", () => {
    for (const knot of KNOT_LIST) {
      const steps = DOJO_KNOT_STEPS[knot.id];
      expect(steps, `missing dojo steps for ${knot.id}`).toBeDefined();
      expect(steps).toHaveLength(5);
      expect(steps.map((s) => s.type)).toEqual([
        "thread",
        "wind",
        "tuck",
        "wet-cinch",
        "snip",
      ]);
      for (const step of steps) {
        expect(step.whatIsIt && step.whatIsIt.length > 10, `missing whatIsIt for ${step.id}`).toBe(true);
        expect(step.whyDoIt && step.whyDoIt.length > 10, `missing whyDoIt for ${step.id}`).toBe(true);
        expect(step.ifWrong && step.ifWrong.length > 10, `missing ifWrong for ${step.id}`).toBe(true);
      }
    }
  });
});

describe("gesture engine math", () => {
  it("advances waypoints sequentially until complete", () => {
    const waypoints = [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
      { x: 300, y: 100 },
    ];
    const miss = advanceWaypoints(0, { x: 200, y: 100 }, waypoints, 30);
    expect(miss.advanced).toBe(false);
    expect(miss.nextIdx).toBe(0);

    const hit1 = advanceWaypoints(0, { x: 112, y: 105 }, waypoints, 30);
    expect(hit1.advanced).toBe(true);
    expect(hit1.nextIdx).toBe(1);
    expect(hit1.completed).toBe(false);

    const hit3 = advanceWaypoints(2, { x: 295, y: 102 }, waypoints, 30);
    expect(hit3.completed).toBe(true);
  });

  it("wraps angle deltas across +-PI accurately", () => {
    expect(computeAngleDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2, 4);
    expect(computeAngleDelta(-Math.PI + 0.1, Math.PI - 0.1)).toBeCloseTo(-0.2, 4);
  });

  it("counts full clockwise and counter-clockwise wind turns", () => {
    const center = { x: 300, y: 170 };
    const radius = 70;

    // Clockwise 2 turns
    let cw = createInitialWindState();
    let lastTurns = 0;
    let cwDone = false;
    for (let i = 0; i <= 40; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      const pt = { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius };
      const res = accumulateWindProgress(cw, center, pt, 2);
      cw = res.nextState;
      lastTurns = res.turnsCompleted;
      cwDone = res.completed;
    }
    expect(lastTurns).toBe(2);
    expect(cwDone).toBe(true);

    // Counter-clockwise 2 turns
    let ccw = createInitialWindState();
    let ccwDone = false;
    for (let i = 0; i <= 40; i += 1) {
      const a = -(i / 20) * Math.PI * 2;
      const pt = { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius };
      const res = accumulateWindProgress(ccw, center, pt, 2);
      ccw = res.nextState;
      ccwDone = res.completed;
    }
    expect(ccwDone).toBe(true);
  });

  it("evaluates tension zones accurately", () => {
    expect(evaluateTensionZone(40)).toBe("too-loose");
    expect(evaluateTensionZone(65)).toBe("good");
    expect(evaluateTensionZone(80)).toBe("perfect");
    expect(evaluateTensionZone(92)).toBe("good");
    expect(evaluateTensionZone(98)).toBe("too-tight");
  });

  it("detects snip cuts on hit or sweep crossing", () => {
    const target = { x: 320, minY: 120, maxY: 220, toleranceX: 16 };
    expect(checkSnipCut(null, { x: 325, y: 170 }, target)).toBe(true);
    expect(checkSnipCut({ x: 260, y: 160 }, { x: 390, y: 180 }, target)).toBe(true);
    expect(checkSnipCut({ x: 260, y: 60 }, { x: 390, y: 60 }, target)).toBe(false);
  });

  it("grades steps and calculates medals", () => {
    expect(gradeStep(0, false, "perfect").label).toBe("SEMPURNA!");
    expect(gradeStep(0, false, "good").label).toBe("BAGUS!");
    expect(gradeStep(1, false).label).toBe("BAGUS!");
    expect(gradeStep(2, false).label).toBe("CUKUP");
    expect(gradeStep(0, true).label).toBe("CUKUP");

    expect(calculateMedal([100, 100, 80, 100, 100]).medal).toBe("gold");
    expect(calculateMedal([80, 80, 100, 60, 80]).medal).toBe("silver");
    expect(calculateMedal([60, 60, 80, 60, 60]).medal).toBe("bronze");
  });

  it("records rig craft & dojo medals without downgrading", () => {
    let progress: GameProgress = {
      ...DEFAULT_PROGRESS,
      rigs: {},
      dojoKnots: {},
      solvedChallenges: [],
    };
    progress = recordRigCraftCompletion(progress, "pelampung-dasar", 3, "gold", 0);
    progress = recordRigCraftCompletion(progress, "pelampung-dasar", 1, "bronze", 4);
    expect(progress.rigs["pelampung-dasar"].bestStars).toBe(3);
    expect(progress.rigs["pelampung-dasar"].bestMedal).toBe("gold");

    progress = recordDojoCompletion(progress, "improved-clinch", 2, "silver", 84);
    progress = recordDojoCompletion(progress, "improved-clinch", 1, "bronze", 60);
    expect(progress.dojoKnots["improved-clinch"].bestMedal).toBe("silver");
    expect(progress.dojoKnots["improved-clinch"].bestScore).toBe(84);
  });

  it("samples and projects continuous rope progress along waypoints", () => {
    const waypoints = [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
      { x: 300, y: 100 },
    ];
    expect(samplePointOnPath(waypoints, 0.5)).toEqual({ x: 150, y: 100 });
    expect(samplePolylineUpTo(waypoints, 1.5)).toEqual([
      { x: 100, y: 100 },
      { x: 200, y: 100 },
      { x: 250, y: 100 },
    ]);

    // Blocks teleporting directly to the far end
    const jump = projectProgressAlongPath(waypoints, 0, { x: 300, y: 100 }, 88, 0.72);
    expect(jump.advanced).toBe(false);
    expect(jump.completed).toBe(false);

    // Smooth forward push inside corridor
    const step1 = projectProgressAlongPath(waypoints, 0, { x: 155, y: 112 }, 88, 0.72);
    expect(step1.advanced).toBe(true);
    expect(step1.progress).toBeCloseTo(0.55, 2);

    // Does not slide backward
    const back = projectProgressAlongPath(waypoints, step1.progress, { x: 110, y: 100 }, 88, 0.72);
    expect(back.advanced).toBe(false);
    expect(back.progress).toBeCloseTo(step1.progress, 2);

    // Advances across node 1 and completes near the end
    const mid = projectProgressAlongPath(waypoints, 0.9, { x: 250, y: 100 }, 88, 0.72);
    expect(mid.progress).toBeCloseTo(1.5, 2);
    const done = projectProgressAlongPath(waypoints, mid.progress, { x: 298, y: 100 }, 88, 0.72);
    expect(done.completed).toBe(true);
    expect(done.progress).toBe(2);
  });

  it("oscillates tension smoothly between min and max across green zone", () => {
    const start = computeOscillatingTension(0, 10, 98, 2600);
    const quarter = computeOscillatingTension(650, 10, 98, 2600);
    const peak = computeOscillatingTension(1300, 10, 98, 2600);
    const falling = computeOscillatingTension(1950, 10, 98, 2600);
    const end = computeOscillatingTension(2600, 10, 98, 2600);

    expect(start).toBe(10);
    expect(quarter).toBeGreaterThan(45);
    expect(quarter).toBeLessThan(65);
    expect(peak).toBe(98);
    expect(falling).toBeLessThan(peak);
    expect(end).toBe(10);

    // Confirm oscillation visits the perfect green zone (72-88%)
    const samples = Array.from({ length: 26 }, (_, i) =>
      computeOscillatingTension(i * 100, 10, 98, 2600)
    );
    expect(samples.some((v) => evaluateTensionZone(v) === "perfect")).toBe(true);
  });
});
