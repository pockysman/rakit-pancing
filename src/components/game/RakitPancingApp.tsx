"use client";

import { useEffect, useState } from "react";
import { KNOT_LIST, KNOTS } from "@/data/knots";
import { DOJO_KNOT_STEPS } from "@/data/craft-steps";
import { RIGS } from "@/data/rigs";
import {
  DEFAULT_PROGRESS,
  loadProgress,
  recordDojoCompletion,
  recordRigCompletion,
  resetProgress,
  saveProgress,
} from "@/lib/storage";
import { playBackHome, playSelectKnot, playToggleSound } from "@/lib/sound";
import { CookingMamaWorkshop } from "@/components/cooking-mama/CookingMamaWorkshop";
import { MainMenuScreen } from "@/components/game/MainMenuScreen";
import { RigBuilderScreen } from "@/components/game/RigBuilderScreen";
import type { GameMode, GameProgress, KnotId } from "@/types/game";

export function RakitPancingApp() {
  const [screen, setScreen] = useState<"menu" | "play" | "rig">("menu");
  const [activeKnotId, setActiveKnotId] = useState<KnotId>(KNOT_LIST[0].id);
  const [activeRigId, setActiveRigId] = useState<string>(RIGS[0].id);
  const [workshopKey, setWorkshopKey] = useState(0);
  const [progress, setProgress] = useState<GameProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveProgress(progress);
  }, [progress, hydrated]);

  const activeKnot = KNOTS[activeKnotId] ?? KNOT_LIST[0];
  const recommendedKnot =
    KNOT_LIST.find((k) => (progress.dojoKnots[k.id]?.bestStars ?? 0) === 0) ??
    activeKnot;
  const activeSteps = DOJO_KNOT_STEPS[activeKnot.id];
  const activeIndex = KNOT_LIST.findIndex((k) => k.id === activeKnot.id);
  const nextKnot =
    activeIndex >= 0 && activeIndex < KNOT_LIST.length - 1
      ? KNOT_LIST[activeIndex + 1]
      : KNOT_LIST[0];

  const knotStarsEarned = KNOT_LIST.reduce(
    (sum, knot) => sum + (progress.dojoKnots[knot.id]?.bestStars ?? 0),
    0
  );
  const rigStarsEarned = RIGS.reduce(
    (sum, rig) => sum + (progress.rigs[rig.id]?.bestStars ?? 0),
    0
  );

  const knotStars = {
    earned: knotStarsEarned,
    max: KNOT_LIST.length * 3,
  };
  const totalMenuStars = {
    earned: knotStarsEarned + rigStarsEarned,
    max: KNOT_LIST.length * 3 + RIGS.length * 3,
  };

  function handleSelectKnot(knotId: KnotId, options?: { silent?: boolean }) {
    if (!options?.silent) {
      playSelectKnot(progress.soundMuted);
    }
    setActiveKnotId(knotId);
    setWorkshopKey((k) => k + 1);
  }

  function handleStartPlay(knotId: KnotId) {
    handleSelectKnot(knotId, { silent: true });
    setScreen("play");
  }

  function handleOpenKnotFromRig(knotId: KnotId) {
    handleSelectKnot(knotId);
    setScreen("play");
  }

  function handleBackToMenu() {
    playBackHome(progress.soundMuted);
    setScreen("menu");
  }

  function handleToggleMute() {
    const nextMuted = !progress.soundMuted;
    setProgress((prev) => ({
      ...prev,
      soundMuted: nextMuted,
    }));
    playToggleSound(nextMuted);
  }

  function handleDojoComplete(
    stars: 1 | 2 | 3,
    medal: "bronze" | "silver" | "gold",
    score: number
  ) {
    setProgress((prev) =>
      recordDojoCompletion(prev, activeKnot.id, stars, medal, score)
    );
  }

  function handleRigComplete(rigId: string, mode: GameMode, mistakes: number) {
    setProgress((prev) => recordRigCompletion(prev, rigId, mode, mistakes));
  }

  function handleResetAll() {
    setProgress(resetProgress());
    setActiveKnotId(KNOT_LIST[0].id);
    setActiveRigId(RIGS[0].id);
    setWorkshopKey((k) => k + 1);
  }

  if (screen === "menu") {
    return (
      <MainMenuScreen
        knots={KNOT_LIST}
        rigCount={RIGS.length}
        recommendedKnot={recommendedKnot}
        dojoProgress={progress.dojoKnots}
        knotStars={totalMenuStars}
        muted={progress.soundMuted}
        onStartPlay={handleStartPlay}
        onOpenRigBuilder={() => setScreen("rig")}
        onToggleMute={handleToggleMute}
        onResetAll={handleResetAll}
      />
    );
  }

  if (screen === "rig") {
    return (
      <RigBuilderScreen
        rigs={RIGS}
        activeRigId={activeRigId}
        progress={progress}
        muted={progress.soundMuted}
        onSelectRig={setActiveRigId}
        onCompleteRig={handleRigComplete}
        onBackToMenu={handleBackToMenu}
        onOpenKnot={handleOpenKnotFromRig}
        onToggleMute={handleToggleMute}
        onResetAll={handleResetAll}
      />
    );
  }

  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden select-none bg-[#d8b88a]">
      {/* Full-bleed wooden crafting desk filling 100% of the viewport */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/workbench-desk.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />

      <div className="relative z-10 w-full h-full">
        <CookingMamaWorkshop
          key={`${activeKnot.id}-${workshopKey}`}
          title={activeKnot.name}
          subtitle={activeKnot.bestFor}
          steps={activeSteps}
          knotIds={[activeKnot.id]}
          lessonSummary={activeKnot.tagline}
          muted={progress.soundMuted}
          primaryCtaLabel={`Lanjut: ${nextKnot.name}`}
          knots={KNOT_LIST}
          activeKnotId={activeKnot.id}
          activeKnot={activeKnot}
          dojoProgress={progress.dojoKnots}
          knotStars={knotStars}
          onSelectKnot={handleSelectKnot}
          onBackToMenu={handleBackToMenu}
          onToggleMute={handleToggleMute}
          onResetAll={handleResetAll}
          onSessionComplete={({ stars, medal, averageScore }) => {
            handleDojoComplete(stars, medal, averageScore);
          }}
          onPrimaryCta={() => handleSelectKnot(nextKnot.id)}
        />
      </div>
    </main>
  );
}
