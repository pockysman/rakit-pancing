import { describe, expect, it } from "vitest";
import { COMPONENTS, GLOSSARY_COMPONENT_IDS } from "@/data/components";
import { KNOTS, KNOT_LIST } from "@/data/knots";
import { RIGS } from "@/data/rigs";
import { SPOT_CHALLENGES } from "@/data/challenges";
import {
  calculateStars,
  createEmptySlots,
  getEarnedBadges,
  getToolboxItems,
  getTotalStars,
  validatePlacement,
} from "@/lib/rig-engine";
import { DEFAULT_PROGRESS, recordRigCompletion } from "@/lib/storage";
import type { GameProgress } from "@/types/game";

describe("data integrity across catalog", () => {
  it("contains all 8 rigs with 5 unique slots, valid components, distractors, and knots", () => {
    expect(RIGS).toHaveLength(8);
    const rigIds = new Set(RIGS.map((r) => r.id));
    expect(rigIds.size).toBe(8);

    for (const rig of RIGS) {
      expect(rig.slots).toHaveLength(5);
      const slotIds = rig.slots.map((s) => s.expectedComponentId);
      expect(new Set(slotIds).size).toBe(5);

      for (const id of slotIds) {
        expect(COMPONENTS[id], `missing component ${id} in rig ${rig.id}`).toBeDefined();
      }

      expect(rig.distractorIds.length).toBeGreaterThanOrEqual(2);
      for (const dId of rig.distractorIds) {
        expect(COMPONENTS[dId], `missing distractor ${dId}`).toBeDefined();
        expect(slotIds).not.toContain(dId);
        expect(rig.wrongReasons[dId], `missing wrongReason for ${dId} in ${rig.id}`).toBeTruthy();
      }

      expect(rig.knotIds.length).toBeGreaterThanOrEqual(1);
      for (const kId of rig.knotIds) {
        expect(KNOTS[kId], `missing knot ${kId}`).toBeDefined();
      }

      expect(rig.simCallouts.length).toBeGreaterThanOrEqual(3);
      expect(rig.lessonSummary.length).toBeGreaterThan(20);
      expect(rig.catchFishName.length).toBeGreaterThan(2);
    }
  });

  it("contains valid glossary items and 4 mandatory knots", () => {
    expect(KNOT_LIST).toHaveLength(4);
    for (const id of GLOSSARY_COMPONENT_IDS) {
      expect(COMPONENTS[id]).toBeDefined();
    }
  });

  it("contains 8 spot challenges with valid rig references", () => {
    expect(SPOT_CHALLENGES).toHaveLength(8);
    const validRigIds = new Set(RIGS.map((r) => r.id));
    for (const challenge of SPOT_CHALLENGES) {
      expect(validRigIds.has(challenge.correctRigId)).toBe(true);
      expect(challenge.options).toHaveLength(3);
      expect(challenge.options.some((o) => o.rigId === challenge.correctRigId)).toBe(true);
      for (const opt of challenge.options) {
        expect(validRigIds.has(opt.rigId)).toBe(true);
      }
    }
  });
});

describe("validatePlacement", () => {
  const pelampung = RIGS[0];

  it("accepts the right component in the right slot and detects completion", () => {
    const placed = createEmptySlots(pelampung);
    const first = validatePlacement(pelampung, placed, 0, "stopper");
    expect(first.ok).toBe(true);
    expect(first.reason).toBe("placed");
    expect(first.isComplete).toBe(false);
    expect(first.nextEmptySlotIndex).toBe(1);

    const almostFull = [
      "stopper",
      "pelampung",
      "timah-merica",
      "kili-kili",
      null,
    ] as (typeof placed);
    const last = validatePlacement(pelampung, almostFull, 4, "kail-umpan");
    expect(last.ok).toBe(true);
    expect(last.isComplete).toBe(true);
    expect(last.nextEmptySlotIndex).toBe(-1);
  });

  it("rejects already filled slots and duplicate components", () => {
    const placed = ["stopper", null, null, null, null] as ReturnType<
      typeof createEmptySlots
    >;
    const filled = validatePlacement(pelampung, placed, 0, "pelampung");
    expect(filled.ok).toBe(false);
    expect(filled.reason).toBe("slot-filled");

    const dup = validatePlacement(pelampung, placed, 1, "stopper");
    expect(dup.ok).toBe(false);
    expect(dup.reason).toBe("already-used");
  });

  it("explains why wrong-order and distractor placements fail", () => {
    const placed = createEmptySlots(pelampung);
    const wrongOrder = validatePlacement(pelampung, placed, 0, "timah-merica");
    expect(wrongOrder.ok).toBe(false);
    expect(wrongOrder.reason).toBe("wrong-slot");
    expect(wrongOrder.message).toContain("slot 3");

    const distractor = validatePlacement(pelampung, placed, 0, "neklin");
    expect(distractor.ok).toBe(false);
    expect(distractor.reason).toBe("distractor");
    expect(distractor.message).toContain("Neklin");
  });
});

describe("calculateStars, badges, total stars, and deterministic toolbox", () => {
  it("computes stars across all 4 mode/mistake branches", () => {
    expect(calculateStars("guided", 2)).toBe(1);
    expect(calculateStars("guided", 0)).toBe(2);
    expect(calculateStars("solo", 1)).toBe(2);
    expect(calculateStars("solo", 0)).toBe(3);
  });

  it("tracks category badges and total stars accurately", () => {
    let progress: GameProgress = { ...DEFAULT_PROGRESS, rigs: {}, solvedChallenges: [] };
    progress = recordRigCompletion(progress, "pelampung-dasar", "solo", 0);
    progress = recordRigCompletion(progress, "glosor", "guided", 0);
    progress = recordRigCompletion(progress, "cabang-dua", "guided", 1);

    const badges = getEarnedBadges(progress, RIGS);
    const kolam = badges.find((b) => b.category === "kolam");
    const laut = badges.find((b) => b.category === "laut");
    expect(kolam?.unlocked).toBe(true);
    expect(kolam?.completedCount).toBe(3);
    expect(laut?.unlocked).toBe(false);

    const stars = getTotalStars(progress, RIGS);
    expect(stars.earned).toBe(6);
    expect(stars.max).toBe(24);
  });

  it("returns ordered guided items and deterministic shuffled solo items", () => {
    const rig = RIGS[0];
    const guided = getToolboxItems(rig, "guided");
    expect(guided).toEqual(rig.slots.map((s) => s.expectedComponentId));

    const soloA = getToolboxItems(rig, "solo");
    const soloB = getToolboxItems(rig, "solo");
    expect(soloA).toEqual(soloB);
    expect(soloA).toHaveLength(rig.slots.length + rig.distractorIds.length);
  });
});
