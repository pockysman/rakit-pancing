import { COMPONENTS } from "@/data/components";
import { CATEGORY_ORDER } from "@/data/rigs";
import type {
  CategoryBadge,
  ComponentId,
  GameMode,
  GameProgress,
  PlacementResult,
  RigCategory,
  RigDefinition,
} from "@/types/game";

const BADGE_META: Record<RigCategory, { title: string; description: string }> = {
  kolam: {
    title: "Pemula Kolam",
    description: "Selesaikan semua rangkaian kategori Air Tawar & Kolam.",
  },
  sungai: {
    title: "Penakluk Arus",
    description: "Selesaikan semua rangkaian kategori Sungai.",
  },
  laut: {
    title: "Pelaut Tangguh",
    description: "Selesaikan semua rangkaian kategori Laut.",
  },
  casting: {
    title: "Master Casting",
    description: "Selesaikan semua rangkaian kategori Casting.",
  },
};

export function createEmptySlots(rig: RigDefinition): (ComponentId | null)[] {
  return rig.slots.map(() => null);
}

export function getNextEmptySlotIndex(placed: (ComponentId | null)[]): number {
  return placed.findIndex((item) => item === null);
}

export function validatePlacement(
  rig: RigDefinition,
  placed: (ComponentId | null)[],
  slotIndex: number,
  partId: ComponentId
): PlacementResult {
  const targetSlot = rig.slots[slotIndex];
  const comp = COMPONENTS[partId];

  if (!targetSlot) {
    return {
      ok: false,
      reason: "wrong-slot",
      message: "Slot tidak ditemukan pada rangkaian ini.",
      isComplete: false,
      nextEmptySlotIndex: getNextEmptySlotIndex(placed),
    };
  }

  if (placed[slotIndex] !== null) {
    const existingName = COMPONENTS[placed[slotIndex] as ComponentId].name;
    return {
      ok: false,
      reason: "slot-filled",
      message: `Slot ${targetSlot.slot} sudah terpasang ${existingName}. Tekan Reset jika ingin menyusun ulang.`,
      isComplete: placed.every((item) => item !== null),
      nextEmptySlotIndex: getNextEmptySlotIndex(placed),
    };
  }

  if (placed.includes(partId)) {
    return {
      ok: false,
      reason: "already-used",
      message: `${comp.name} sudah terpasang di senar.`,
      isComplete: false,
      nextEmptySlotIndex: getNextEmptySlotIndex(placed),
    };
  }

  if (partId === targetSlot.expectedComponentId) {
    const nextPlaced = [...placed];
    nextPlaced[slotIndex] = partId;
    const nextEmpty = getNextEmptySlotIndex(nextPlaced);
    const isComplete = nextEmpty === -1;
    return {
      ok: true,
      reason: "placed",
      message: isComplete
        ? `Rangkaian lengkap! Semua ${rig.slots.length} komponen terpasang dengan benar. Sekarang klik "Uji Lempar ke Air →"!`
        : `Tepat! ${comp.name} terpasang di ${targetSlot.label}. Lanjutkan ke slot berikutnya!`,
      isComplete,
      nextEmptySlotIndex: nextEmpty,
    };
  }

  if (rig.distractorIds.includes(partId)) {
    return {
      ok: false,
      reason: "distractor",
      message:
        rig.wrongReasons[partId] ??
        `${comp.name} bukan komponen yang dibutuhkan pada rangkaian ${rig.name}.`,
      isComplete: false,
      nextEmptySlotIndex: getNextEmptySlotIndex(placed),
    };
  }

  const correctIndex = rig.slots.findIndex((s) => s.expectedComponentId === partId);
  if (correctIndex === -1) {
    return {
      ok: false,
      reason: "distractor",
      message: `${comp.name} tidak dipakai pada rangkaian ${rig.name}.`,
      isComplete: false,
      nextEmptySlotIndex: getNextEmptySlotIndex(placed),
    };
  }

  const directionText =
    correctIndex > slotIndex
      ? `seharusnya dipasang lebih bawah (slot ${correctIndex + 1})`
      : `berada lebih atas (slot ${correctIndex + 1})`;

  return {
    ok: false,
    reason: "wrong-slot",
    message: `${comp.name} ${directionText}. Pada ${targetSlot.label.toLowerCase()}, perannya tidak akan bekerja sebagaimana mestinya di dalam air.`,
    isComplete: false,
    nextEmptySlotIndex: getNextEmptySlotIndex(placed),
  };
}

export function calculateStars(mode: GameMode, mistakes: number): 1 | 2 | 3 {
  if (mode === "solo" && mistakes === 0) return 3;
  if (mode === "guided" && mistakes === 0) return 2;
  if (mode === "solo" && mistakes > 0) return 2;
  return 1;
}

export function getEarnedBadges(
  progress: GameProgress,
  rigs: RigDefinition[]
): CategoryBadge[] {
  return CATEGORY_ORDER.map((category) => {
    const categoryRigs = rigs.filter((rig) => rig.category === category);
    const completedCount = categoryRigs.filter((rig) => {
      const rp = progress.rigs[rig.id];
      return Boolean(rp && (rp.completedGuided || rp.completedSolo || rp.bestStars > 0));
    }).length;

    return {
      category,
      title: BADGE_META[category].title,
      description: BADGE_META[category].description,
      unlocked: categoryRigs.length > 0 && completedCount === categoryRigs.length,
      completedCount,
      totalCount: categoryRigs.length,
    };
  });
}

export function getTotalStars(
  progress: GameProgress,
  rigs: RigDefinition[]
): { earned: number; max: number } {
  const earned = rigs.reduce((sum, rig) => {
    return sum + (progress.rigs[rig.id]?.bestStars ?? 0);
  }, 0);
  return { earned, max: rigs.length * 3 };
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function deterministicShuffle<T>(items: T[], seedText: string): T[] {
  const copy = [...items];
  let state = hashSeed(seedText);
  const nextRand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns toolbox items deterministically so SSR and client hydration always match.
 * Guided mode keeps the natural order without distractors; Solo mode mixes slots + distractors.
 */
export function getToolboxItems(rig: RigDefinition, mode: GameMode): ComponentId[] {
  const base = rig.slots.map((slot) => slot.expectedComponentId);
  if (mode === "guided") {
    return base;
  }
  return deterministicShuffle([...base, ...rig.distractorIds], `${rig.id}:solo`);
}
