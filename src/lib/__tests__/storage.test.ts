import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_PROGRESS,
  STORAGE_KEY,
  loadProgress,
  recordChallengeSolved,
  recordRigCompletion,
  resetProgress,
  saveProgress,
} from "@/lib/storage";

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  clear(): void {
    this.map.clear();
  }
}

describe("storage persistence", () => {
  const mem = new MemoryStorage();

  beforeEach(() => {
    mem.clear();
    (globalThis as unknown as { window: { localStorage: MemoryStorage } }).window = {
      localStorage: mem,
    };
  });

  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  it("returns default progress when storage is empty or malformed", () => {
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
    mem.setItem(STORAGE_KEY, "{not-valid-json");
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it("persists completion and never downgrades earned stars", () => {
    let progress = loadProgress();
    progress = recordRigCompletion(progress, "pelampung-dasar", "solo", 0);
    expect(progress.rigs["pelampung-dasar"].bestStars).toBe(3);

    progress = recordRigCompletion(progress, "pelampung-dasar", "guided", 4);
    expect(progress.rigs["pelampung-dasar"].bestStars).toBe(3);
    expect(progress.rigs["pelampung-dasar"].completedGuided).toBe(true);
    expect(progress.rigs["pelampung-dasar"].completedSolo).toBe(true);

    progress = recordChallengeSolved(progress, "spot-kolam-nila");
    progress = recordChallengeSolved(progress, "spot-kolam-nila");
    expect(progress.solvedChallenges).toEqual(["spot-kolam-nila"]);

    saveProgress(progress);
    const reloaded = loadProgress();
    expect(reloaded.rigs["pelampung-dasar"].bestStars).toBe(3);
    expect(reloaded.solvedChallenges).toEqual(["spot-kolam-nila"]);

    const fresh = resetProgress();
    expect(fresh.rigs).toEqual({});
    expect(loadProgress().rigs).toEqual({});
  });
});
