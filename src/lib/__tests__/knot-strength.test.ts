import { describe, expect, it } from "vitest";
import { evaluateKnotIntegrity } from "../knot-strength";
import type { StepResult } from "@/types/game";

function makeResults(scores: Array<100 | 80 | 60>): StepResult[] {
  return scores.map((score, i) => ({
    stepId: `s-${i + 1}`,
    title: `Step ${i + 1}`,
    label: score === 100 ? "SEMPURNA!" : score === 80 ? "BAGUS!" : "CUKUP",
    score,
  }));
}

describe("evaluateKnotIntegrity", () => {
  it("passes load test with capacity >= targetLoadKg for clean high-score knots", () => {
    const res = evaluateKnotIntegrity(makeResults([100, 100, 100, 100, 100]), 6.0);
    expect(res.holdsLoad).toBe(true);
    expect(res.failureMode).toBe("none");
    expect(res.integrityPct).toBe(100);
    expect(res.maxHoldKg).toBeGreaterThanOrEqual(6.0);
  });

  it("passes load test for solid BAGUS scores when no critical step failed", () => {
    const res = evaluateKnotIntegrity(makeResults([80, 80, 80, 80, 80]), 4.5);
    expect(res.holdsLoad).toBe(true);
    expect(res.integrityPct).toBeGreaterThanOrEqual(80);
    expect(res.maxHoldKg).toBeGreaterThanOrEqual(4.5);
  });

  it("fails with burn-snap when wet-cinch (step 4) was skipped or weak", () => {
    const res = evaluateKnotIntegrity(
      makeResults([100, 100, 100, 60, 100]),
      5.0,
      [false, false, false, true, false]
    );
    expect(res.holdsLoad).toBe(false);
    expect(res.failureMode).toBe("burn-snap");
    expect(res.maxHoldKg).toBeLessThan(5.0);
    expect(res.diagnosisTitle.length).toBeGreaterThan(5);
    expect(res.diagnosisReason.length).toBeGreaterThan(10);
  });

  it("fails with slip when tuck / lock (step 3) was skipped", () => {
    const res = evaluateKnotIntegrity(
      makeResults([100, 100, 60, 100, 100]),
      12.0,
      [false, false, true, false, false]
    );
    expect(res.holdsLoad).toBe(false);
    expect(res.failureMode).toBe("slip");
    expect(res.maxHoldKg).toBeLessThan(12.0);
  });

  it("fails cleanly on empty results", () => {
    const res = evaluateKnotIntegrity([], 4.5);
    expect(res.holdsLoad).toBe(false);
    expect(res.failureMode).toBe("loose");
    expect(res.maxHoldKg).toBeLessThan(4.5);
  });
});
