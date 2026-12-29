export type RigCategory = "kolam" | "sungai" | "laut" | "casting";

export type Difficulty = "Pemula" | "Menengah" | "Lanjutan";

export type SimType =
  | "float-calm"
  | "bottom-sliding"
  | "float-double"
  | "river-bottom"
  | "river-float"
  | "sea-bottom"
  | "sea-livebait"
  | "casting-retrieve";

export type GameMode = "guided" | "solo";

export type ActionStepType =
  | "thread"
  | "wind"
  | "tuck"
  | "wet-cinch"
  | "snip"
  | "attach";

export type AttachVariant = "slide-depth" | "pinch-split" | "hook-bait";

export type MedalType = "none" | "bronze" | "silver" | "gold";

export type StepGradeLabel = "SEMPURNA!" | "BAGUS!" | "CUKUP";

export type CoachMood = "ready" | "encourage" | "happy" | "celebrate";

export type ComponentId =
  | "stopper"
  | "pelampung"
  | "pelampung-arus"
  | "timah-merica"
  | "timah-bolong"
  | "timah-split"
  | "timah-bandul"
  | "timah-laut"
  | "timah-peluru"
  | "kili-kili"
  | "kili-cabang"
  | "kili-besar"
  | "leader"
  | "senar-pe"
  | "senar-bawah"
  | "neklin"
  | "snap"
  | "kail-umpan"
  | "kail-cabang-dua"
  | "kail-samping"
  | "kail-laut"
  | "kail-atas"
  | "kail-ekor"
  | "umpan-hidup"
  | "soft-lure";

export type KnotId =
  | "improved-clinch"
  | "loop-knot"
  | "dropper-loop"
  | "fg-albright"
  | "fg-knot";

export interface TackleComponent {
  id: ComponentId;
  name: string;
  shortName: string;
  englishName: string;
  role: string;
  description: string;
  group: "Pelampung & Stopper" | "Pemberat (Timah)" | "Konektor & Senar" | "Kail & Umpan";
}

export interface RigSlot {
  slot: number;
  label: string;
  expectedComponentId: ComponentId;
  hint: string;
}

export interface SimCallout {
  label: string;
  detail: string;
}

export type KnotVisualContext =
  | "hook-eye"
  | "lure-ring"
  | "mid-line"
  | "pe-leader"
  | "fg-straight";

export interface CraftStep {
  id: string;
  type: ActionStepType;
  title: string;
  coachCue: string;
  tip: string;
  componentId: ComponentId;
  targetTurns?: number;
  timerSeconds: number;
  attachVariant?: AttachVariant;
  depthLabel?: string;
  visualContext?: KnotVisualContext;
  whatIsIt?: string;
  whyDoIt?: string;
  ifWrong?: string;
  nodeHints?: string[];
}

export interface Point2D {
  x: number;
  y: number;
}

export interface WindState {
  accumulatedRad: number;
  lastAngle: number | null;
  direction: 1 | -1 | 0;
}

export interface StepResult {
  stepId: string;
  title: string;
  label: StepGradeLabel;
  score: 100 | 80 | 60;
}

export interface RigDefinition {
  id: string;
  name: string;
  category: RigCategory;
  categoryLabel: string;
  difficulty: Difficulty;
  targetFish: string[];
  catchFishName: string;
  summary: string;
  lessonSummary: string;
  spotCondition: string;
  simType: SimType;
  knotIds: KnotId[];
  slots: RigSlot[];
  distractorIds: ComponentId[];
  wrongReasons: Partial<Record<ComponentId, string>>;
  simCallouts: SimCallout[];
}

export interface KnotDefinition {
  id: KnotId;
  name: string;
  tagline: string;
  bestFor: string;
  difficulty: Difficulty;
  steps: string[];
  lineSpec?: string;
  lineNote?: string;
  targetLoadKg?: number;
}

export interface SpotChallenge {
  id: string;
  title: string;
  category: RigCategory;
  scenario: string;
  waterDepth: string;
  current: string;
  targetFish: string;
  options: {
    rigId: string;
    label: string;
  }[];
  correctRigId: string;
  explanation: string;
}

export interface RigProgress {
  completedGuided: boolean;
  completedSolo: boolean;
  bestStars: 0 | 1 | 2 | 3;
  bestMedal?: MedalType;
  bestMistakes: number;
  lastPlayedAt: string;
}

export interface DojoProgress {
  bestStars: 0 | 1 | 2 | 3;
  bestMedal: MedalType;
  bestScore: number;
  lastPlayedAt: string;
}

export interface GameProgress {
  version: 1;
  rigs: Record<string, RigProgress>;
  dojoKnots: Record<string, DojoProgress>;
  solvedChallenges: string[];
  soundMuted: boolean;
  theme: "light" | "dark" | "system";
}

export interface CategoryBadge {
  category: RigCategory;
  title: string;
  description: string;
  unlocked: boolean;
  completedCount: number;
  totalCount: number;
}

export interface PlacementResult {
  ok: boolean;
  reason: "placed" | "slot-filled" | "already-used" | "wrong-slot" | "distractor";
  message: string;
  isComplete: boolean;
  nextEmptySlotIndex: number;
}
