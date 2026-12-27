import { calculateStars } from "@/lib/rig-engine";
import type {
  DojoProgress,
  GameMode,
  GameProgress,
  MedalType,
  RigProgress,
} from "@/types/game";

export const STORAGE_KEY = "rakit-pancing-progress-v1";

export const DEFAULT_PROGRESS: GameProgress = {
  version: 1,
  rigs: {},
  dojoKnots: {},
  solvedChallenges: [],
  soundMuted: false,
  theme: "system",
};

const MEDAL_RANK: Record<MedalType, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  gold: 3,
};

function normalizeMedal(value: unknown): MedalType {
  if (value === "gold" || value === "silver" || value === "bronze") {
    return value;
  }
  return "none";
}

function higherMedal(a: MedalType, b: MedalType): MedalType {
  return MEDAL_RANK[a] >= MEDAL_RANK[b] ? a : b;
}

function sanitizeProgress(raw: unknown): GameProgress {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PROGRESS, rigs: {}, dojoKnots: {}, solvedChallenges: [] };
  }

  const candidate = raw as Partial<GameProgress>;
  const rigs: Record<string, RigProgress> = {};

  if (candidate.rigs && typeof candidate.rigs === "object") {
    for (const [rigId, value] of Object.entries(candidate.rigs)) {
      if (!value || typeof value !== "object") continue;
      const entry = value as Partial<RigProgress>;
      const stars =
        entry.bestStars === 1 || entry.bestStars === 2 || entry.bestStars === 3
          ? entry.bestStars
          : 0;
      rigs[rigId] = {
        completedGuided: Boolean(entry.completedGuided),
        completedSolo: Boolean(entry.completedSolo),
        bestStars: stars,
        bestMedal: normalizeMedal(entry.bestMedal),
        bestMistakes:
          typeof entry.bestMistakes === "number" && entry.bestMistakes >= 0
            ? entry.bestMistakes
            : 0,
        lastPlayedAt:
          typeof entry.lastPlayedAt === "string"
            ? entry.lastPlayedAt
            : new Date(0).toISOString(),
      };
    }
  }

  const dojoKnots: Record<string, DojoProgress> = {};
  if (candidate.dojoKnots && typeof candidate.dojoKnots === "object") {
    for (const [knotId, value] of Object.entries(candidate.dojoKnots)) {
      if (!value || typeof value !== "object") continue;
      const entry = value as Partial<DojoProgress>;
      const stars =
        entry.bestStars === 1 || entry.bestStars === 2 || entry.bestStars === 3
          ? entry.bestStars
          : 0;
      dojoKnots[knotId] = {
        bestStars: stars,
        bestMedal: normalizeMedal(entry.bestMedal),
        bestScore:
          typeof entry.bestScore === "number" && entry.bestScore >= 0
            ? entry.bestScore
            : 0,
        lastPlayedAt:
          typeof entry.lastPlayedAt === "string"
            ? entry.lastPlayedAt
            : new Date(0).toISOString(),
      };
    }
  }

  const solvedChallenges = Array.isArray(candidate.solvedChallenges)
    ? candidate.solvedChallenges.filter((id): id is string => typeof id === "string")
    : [];

  const theme =
    candidate.theme === "light" ||
    candidate.theme === "dark" ||
    candidate.theme === "system"
      ? candidate.theme
      : "system";

  return {
    version: 1,
    rigs,
    dojoKnots,
    solvedChallenges: Array.from(new Set(solvedChallenges)),
    soundMuted: Boolean(candidate.soundMuted),
    theme,
  };
}

export function loadProgress(): GameProgress {
  if (typeof window === "undefined") {
    return { ...DEFAULT_PROGRESS, rigs: {}, dojoKnots: {}, solvedChallenges: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, rigs: {}, dojoKnots: {}, solvedChallenges: [] };
    }
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS, rigs: {}, dojoKnots: {}, solvedChallenges: [] };
  }
}

export function saveProgress(progress: GameProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions safely.
  }
}

export function recordRigCompletion(
  progress: GameProgress,
  rigId: string,
  mode: GameMode,
  mistakes: number
): GameProgress {
  const safeMistakes = Math.max(0, Math.floor(mistakes));
  const earnedStars = calculateStars(mode, safeMistakes);
  const existing = progress.rigs[rigId];

  const nextBestStars = Math.max(existing?.bestStars ?? 0, earnedStars) as
    | 0
    | 1
    | 2
    | 3;
  const nextBestMistakes = existing
    ? Math.min(existing.bestMistakes, safeMistakes)
    : safeMistakes;

  return {
    ...progress,
    rigs: {
      ...progress.rigs,
      [rigId]: {
        completedGuided: Boolean(existing?.completedGuided) || mode === "guided",
        completedSolo: Boolean(existing?.completedSolo) || mode === "solo",
        bestStars: nextBestStars,
        bestMedal: existing?.bestMedal ?? "none",
        bestMistakes: nextBestMistakes,
        lastPlayedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordRigCraftCompletion(
  progress: GameProgress,
  rigId: string,
  stars: 1 | 2 | 3,
  medal: "bronze" | "silver" | "gold",
  mistakes: number
): GameProgress {
  const safeMistakes = Math.max(0, Math.floor(mistakes));
  const existing = progress.rigs[rigId];
  const nextBestStars = Math.max(existing?.bestStars ?? 0, stars) as 0 | 1 | 2 | 3;
  const nextBestMedal = higherMedal(existing?.bestMedal ?? "none", medal);
  const nextBestMistakes = existing
    ? Math.min(existing.bestMistakes, safeMistakes)
    : safeMistakes;

  return {
    ...progress,
    rigs: {
      ...progress.rigs,
      [rigId]: {
        completedGuided: true,
        completedSolo: Boolean(existing?.completedSolo) || medal === "gold",
        bestStars: nextBestStars,
        bestMedal: nextBestMedal,
        bestMistakes: nextBestMistakes,
        lastPlayedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordDojoCompletion(
  progress: GameProgress,
  knotId: string,
  stars: 1 | 2 | 3,
  medal: "bronze" | "silver" | "gold",
  score: number
): GameProgress {
  const existing = progress.dojoKnots[knotId];
  return {
    ...progress,
    dojoKnots: {
      ...progress.dojoKnots,
      [knotId]: {
        bestStars: Math.max(existing?.bestStars ?? 0, stars) as 0 | 1 | 2 | 3,
        bestMedal: higherMedal(existing?.bestMedal ?? "none", medal),
        bestScore: Math.max(existing?.bestScore ?? 0, Math.round(score)),
        lastPlayedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordChallengeSolved(
  progress: GameProgress,
  challengeId: string
): GameProgress {
  if (progress.solvedChallenges.includes(challengeId)) {
    return progress;
  }
  return {
    ...progress,
    solvedChallenges: [...progress.solvedChallenges, challengeId],
  };
}

export function resetProgress(): GameProgress {
  const fresh: GameProgress = {
    version: 1,
    rigs: {},
    dojoKnots: {},
    solvedChallenges: [],
    soundMuted: false,
    theme: "system",
  };
  saveProgress(fresh);
  return fresh;
}
