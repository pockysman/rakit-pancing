import { describe, expect, it } from "vitest";
import {
  applyRopeImpulse,
  buildHelixWrapSegments,
  buildSmoothRopePath,
  createRope,
  findClosestRopeNode,
  splitRopeAtIndex,
  stepRopePhysics,
  stepSpring1D,
} from "@/lib/rope-physics";

describe("2D Verlet rope physics", () => {
  it("droops naturally under gravity while keeping pinned anchor fixed", () => {
    const rope = createRope({ x: 100, y: 120 }, { x: 260, y: 120 }, 12, true);
    const startY = rope[rope.length - 1].y;

    for (let i = 0; i < 40; i += 1) {
      stepRopePhysics(rope, { segmentLength: 14.5, gravity: 0.35 });
    }

    expect(rope[0].x).toBe(100);
    expect(rope[0].y).toBe(120);
    expect(rope[rope.length - 1].y).toBeGreaterThan(startY + 40);
  });

  it("preserves segment lengths when grabbing and bending the tip", () => {
    const segLen = 12;
    const rope = createRope({ x: 100, y: 170 }, { x: 280, y: 170 }, 16, true);

    for (let i = 0; i < 25; i += 1) {
      stepRopePhysics(rope, {
        segmentLength: segLen,
        gravity: 0.15,
        grab: { index: 15, x: 210, y: 95 },
        iterations: 16,
      });
    }

    expect(rope[15].x).toBeCloseTo(210, 1);
    expect(rope[15].y).toBeCloseTo(95, 1);

    for (let i = 0; i < rope.length - 1; i += 1) {
      const dist = Math.hypot(rope[i + 1].x - rope[i].x, rope[i + 1].y - rope[i].y);
      expect(dist).toBeGreaterThan(segLen * 0.72);
      expect(dist).toBeLessThan(segLen * 1.28);
    }
  });

  it("deflects nodes outside circular obstacles", () => {
    const obstacle = { x: 180, y: 170, r: 24 };
    const rope = createRope({ x: 100, y: 170 }, { x: 260, y: 170 }, 10, true);

    for (let i = 0; i < 10; i += 1) {
      stepRopePhysics(rope, {
        segmentLength: 18,
        gravity: 0,
        obstacles: [obstacle],
        iterations: 12,
      });
    }

    for (const node of rope) {
      const d = Math.hypot(node.x - obstacle.x, node.y - obstacle.y);
      expect(d).toBeGreaterThanOrEqual(obstacle.r - 0.5);
    }
  });

  it("builds valid quadratic Bezier SVG paths and supports node grabbing/impulses", () => {
    const rope = createRope({ x: 100, y: 170 }, { x: 220, y: 170 }, 8, true);
    const d = buildSmoothRopePath(rope);
    expect(d.startsWith("M 100.0 170.0")).toBe(true);
    expect(d.includes(" Q ")).toBe(true);

    // Prioritizes tip grab within maxDist
    expect(findClosestRopeNode(rope, { x: 215, y: 175 }, 40)).toBe(7);

    // Impulse moves nearby nodes smoothly
    const prevOldY = rope[4].oldY;
    applyRopeImpulse(rope, rope[4].x, rope[4].y, 35, 0, 4);
    expect(rope[4].oldY).toBeLessThan(prevOldY);
  });

  it("splits rope cleanly so right piece falls freely under gravity", () => {
    const rope = createRope({ x: 100, y: 150 }, { x: 300, y: 150 }, 12, true);
    const { left, right } = splitRopeAtIndex(rope, 4);
    expect(left.length).toBe(5);
    expect(right.length).toBe(7);
    expect(left[0].pinned).toBe(true);
    expect(right.every((n) => !n.pinned)).toBe(true);

    const startY = right[0].y;
    for (let i = 0; i < 30; i += 1) {
      stepRopePhysics(right, {
        segmentLength: 18,
        gravity: 0.55,
        bounds: { minX: 0, maxX: 600, minY: 0, maxY: 600 },
      });
    }
    expect(right[0].y).toBeGreaterThan(startY + 60);
  });

  it("builds seamless 3D over/under helix wrap segments and advances attachPoint", () => {
    const start = buildHelixWrapSegments({
      startX: 200,
      centerY: 166,
      turnsProgress: 0,
      spacing: 24,
    });
    expect(start.backPaths).toHaveLength(0);
    expect(start.frontPaths).toHaveLength(0);

    const wrap = buildHelixWrapSegments({
      startX: 200,
      centerY: 166,
      turnsProgress: 2.35,
      spacing: 24,
      radiusY: 22,
      stretchAmp: 6,
    });
    expect(wrap.backPaths.length).toBeGreaterThan(0);
    expect(wrap.frontPaths.length).toBeGreaterThan(0);
    expect(wrap.attachPoint.x).toBeGreaterThan(245);
  });

  it("converges damped harmonic spring smoothly toward target", () => {
    const spring = { value: 18, vel: 0 };
    for (let i = 0; i < 60; i += 1) {
      stepSpring1D(spring, 0, 0.16, 0.8);
    }
    expect(Math.abs(spring.value)).toBeLessThan(0.2);
    expect(Math.abs(spring.vel)).toBeLessThan(0.2);
  });
});
