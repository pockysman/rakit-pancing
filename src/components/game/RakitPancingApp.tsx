"use client";

import { useEffect, useState } from "react";
import { Moon, RotateCcw, Star, Sun, Volume2, VolumeX } from "lucide-react";
import { RIGS, getRigById } from "@/data/rigs";
import { RIG_CRAFT_STEPS } from "@/data/craft-steps";
import { getEarnedBadges, getTotalStars } from "@/lib/rig-engine";
import {
  DEFAULT_PROGRESS,
  loadProgress,
  recordChallengeSolved,
  recordDojoCompletion,
  recordRigCraftCompletion,
  resetProgress,
  saveProgress,
} from "@/lib/storage";
import { playClick } from "@/lib/sound";
import { WelcomeHomeView } from "@/components/game/WelcomeHomeView";
import { RigMapView } from "@/components/game/RigMapView";
import { GlossaryView } from "@/components/game/GlossaryView";
import { SpotChallengeView } from "@/components/game/SpotChallengeView";
import { WaterSimulation } from "@/components/water-sim/WaterSimulation";
import { CookingMamaWorkshop } from "@/components/cooking-mama/CookingMamaWorkshop";
import { DojoSimpulView } from "@/components/cooking-mama/DojoSimpulView";
import type { GameProgress, KnotId } from "@/types/game";

type Screen = "home" | "map" | "workbench" | "water" | "dojo" | "glossary" | "challenge";

export function RakitPancingApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [activeRigId, setActiveRigId] = useState<string>(RIGS[0].id);
  const [workbenchKey, setWorkbenchKey] = useState(0);
  const [lastEarnedStars, setLastEarnedStars] = useState<1 | 2 | 3>(2);
  const [progress, setProgress] = useState<GameProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    const prefersDark =
      loaded.theme === "dark" ||
      (loaded.theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    setIsDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveProgress(progress);
  }, [progress, hydrated]);

  const activeRig = getRigById(activeRigId) ?? RIGS[0];
  const activeSteps = RIG_CRAFT_STEPS[activeRig.id] ?? RIG_CRAFT_STEPS[RIGS[0].id];
  const activeRigIndex = RIGS.findIndex((r) => r.id === activeRig.id);
  const hasNextRig = activeRigIndex >= 0 && activeRigIndex < RIGS.length - 1;
  const totalStars = getTotalStars(progress, RIGS);
  const badges = getEarnedBadges(progress, RIGS);

  function openRig(rigId: string) {
    playClick(progress.soundMuted);
    setActiveRigId(rigId);
    setWorkbenchKey((k) => k + 1);
    setScreen("workbench");
  }

  function handleToggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    setProgress((prev) => ({
      ...prev,
      theme: nextDark ? "dark" : "light",
    }));
  }

  function handleToggleMute() {
    setProgress((prev) => ({
      ...prev,
      soundMuted: !prev.soundMuted,
    }));
  }

  function handleRigCraftComplete(summary: {
    stars: 1 | 2 | 3;
    medal: "gold" | "silver" | "bronze";
    averageScore: number;
    mistakes: number;
  }) {
    setLastEarnedStars(summary.stars);
    setProgress((prev) =>
      recordRigCraftCompletion(
        prev,
        activeRig.id,
        summary.stars,
        summary.medal,
        summary.mistakes
      )
    );
  }

  function handleDojoComplete(
    knotId: KnotId,
    stars: 1 | 2 | 3,
    medal: "bronze" | "silver" | "gold",
    score: number
  ) {
    setProgress((prev) => recordDojoCompletion(prev, knotId, stars, medal, score));
  }

  function handleSolveChallenge(challengeId: string) {
    setProgress((prev) => recordChallengeSolved(prev, challengeId));
  }

  function handleResetAll() {
    const fresh = resetProgress();
    setProgress({ ...fresh, theme: isDark ? "dark" : "light" });
    setConfirmResetOpen(false);
    setScreen("home");
  }

  const navItems: { id: Screen; label: string }[] = [
    { id: "home", label: "Beranda" },
    { id: "map", label: "8 Rangkaian" },
    { id: "dojo", label: "Dojo Simpul" },
    { id: "challenge", label: "Tantangan Spot" },
    { id: "glossary", label: "Glosarium" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4">
      {/* Clean Cozy Game HUD Header */}
      <header className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl p-3 sm:p-4 space-y-2.5 card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setScreen("home")}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <div
              className="w-10 h-10 rounded-2xl bg-[#0284c7] border-b-4 border-[#075985] text-white flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 32 32"
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 5v14a5.5 5.5 0 0 1-11 0v-2.5" />
                <path d="M10 16.5l3 2" />
                <circle cx="21" cy="5" r="2" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black leading-tight">
                Rakit Pancing
              </h1>
              <p className="text-xs text-[var(--fg-muted)] font-semibold hidden sm:block">
                Tutorial Merakit &amp; Mengikat Pancing Mudah
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 text-xs">
            <div
              className="px-3 py-1.5 rounded-2xl bg-[#fef3c7] border-2 border-[#f59e0b] text-[#92400e] font-black inline-flex items-center gap-1 tabular-nums"
              title="Total bintang diperoleh"
            >
              <Star className="w-3.5 h-3.5 text-[#f59e0b]" fill="currentColor" />
              <span>
                {totalStars.earned}/{totalStars.max}
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={progress.soundMuted ? "Aktifkan suara" : "Bisukan suara"}
              className="btn-game p-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] cursor-pointer"
            >
              {progress.soundMuted ? (
                <VolumeX className="w-4 h-4 text-[var(--fg-muted)]" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
              className="btn-game p-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              aria-label="Reset semua progres"
              className="btn-game p-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[var(--fg-muted)]" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-[var(--border)]"
        >
          {navItems.map((item) => {
            const active =
              screen === item.id ||
              ((screen === "workbench" || screen === "water") && item.id === "map");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClick(progress.soundMuted);
                  setScreen(item.id);
                }}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer shrink-0 ${
                  active
                    ? "bg-[#0284c7] text-white shadow-sm"
                    : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main>
        {screen === "home" && (
          <WelcomeHomeView
            progress={progress}
            totalStars={totalStars}
            onStartRig={openRig}
            onOpenMap={() => setScreen("map")}
            onOpenDojo={() => setScreen("dojo")}
            onOpenChallenge={() => setScreen("challenge")}
            onOpenGlossary={() => setScreen("glossary")}
          />
        )}

        {screen === "map" && (
          <RigMapView
            rigs={RIGS}
            progress={progress}
            badges={badges}
            onSelectRig={openRig}
            onOpenDojo={() => setScreen("dojo")}
            onOpenChallenge={() => setScreen("challenge")}
            onOpenGlossary={() => setScreen("glossary")}
          />
        )}

        {screen === "workbench" && (
          <CookingMamaWorkshop
            key={`${activeRig.id}-${workbenchKey}`}
            title={`Rakit & Ikat: ${activeRig.name}`}
            subtitle={`${activeRig.categoryLabel} · Target: ${activeRig.targetFish.join(", ")}`}
            steps={activeSteps}
            knotIds={activeRig.knotIds}
            lessonSummary={activeRig.lessonSummary}
            muted={progress.soundMuted}
            primaryCtaLabel="Uji Lempar ke Air"
            onBack={() => setScreen("map")}
            onSessionComplete={handleRigCraftComplete}
            onPrimaryCta={() => setScreen("water")}
          />
        )}

        {screen === "dojo" && (
          <DojoSimpulView
            dojoProgress={progress.dojoKnots}
            muted={progress.soundMuted}
            onCompleteKnot={handleDojoComplete}
            onBackToMap={() => setScreen("home")}
          />
        )}

        {screen === "water" && (
          <WaterSimulation
            rig={activeRig}
            earnedStars={lastEarnedStars}
            muted={progress.soundMuted}
            hasNextRig={hasNextRig}
            onBackToWorkbench={() => setScreen("workbench")}
            onNextRig={() => {
              if (hasNextRig) {
                openRig(RIGS[activeRigIndex + 1].id);
              }
            }}
            onBackToMap={() => setScreen("map")}
          />
        )}

        {screen === "challenge" && (
          <SpotChallengeView
            solvedIds={progress.solvedChallenges}
            muted={progress.soundMuted}
            onSolve={handleSolveChallenge}
            onStartRig={openRig}
            onBackToMap={() => setScreen("home")}
          />
        )}

        {screen === "glossary" && (
          <GlossaryView onBackToMap={() => setScreen("home")} />
        )}
      </main>

      <footer className="text-center text-xs text-[var(--fg-muted)] pt-1 pb-4 font-medium">
        Rakit Pancing · Belajar merakit &amp; mengikat rangkaian memancing dengan mudah · Progres tersimpan otomatis.
      </footer>

      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black">Reset Semua Progres?</h3>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Semua medali, bintang, lencana kategori, progres Dojo Simpul, dan tantangan spot di browser ini akan dihapus.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="btn-game px-3.5 py-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="btn-game px-3.5 py-2 rounded-xl bg-[#ef4444] border-[#991b1b] text-white text-xs font-black cursor-pointer"
              >
                Ya, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
