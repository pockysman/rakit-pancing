"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  ChevronDown,
  HelpCircle,
  Home,
  Menu,
  RotateCcw,
  SkipForward,
  Star,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { calculateMedal, gradeStep } from "@/lib/gesture-engine";
import { evaluateKnotIntegrity } from "@/lib/knot-strength";
import {
  playClick,
  playCloseModal,
  playHelpChime,
  playMedalFanfare,
  playOpenMenu,
} from "@/lib/sound";
import { ContinuousKnotStage } from "@/components/cooking-mama/ContinuousKnotStage";
import { DropperLoopStage } from "@/components/cooking-mama/DropperLoopStage";
import { FgKnotStage } from "@/components/cooking-mama/FgKnotStage";
import { KnotLoadTestOverlay } from "@/components/cooking-mama/KnotLoadTestOverlay";
import type {
  CraftStep,
  DojoProgress,
  KnotDefinition,
  KnotId,
  StepResult,
} from "@/types/game";

interface CookingMamaWorkshopProps {
  title: string;
  subtitle: string;
  steps: CraftStep[];
  knotIds: KnotId[];
  lessonSummary: string;
  muted: boolean;
  primaryCtaLabel: string;
  knots: KnotDefinition[];
  activeKnotId: KnotId;
  activeKnot?: KnotDefinition;
  dojoProgress: Record<string, DojoProgress>;
  knotStars: { earned: number; max: number };
  onSelectKnot: (knotId: KnotId) => void;
  onBackToMenu?: () => void;
  onToggleMute: () => void;
  onResetAll: () => void;
  onSessionComplete: (summary: {
    stars: 1 | 2 | 3;
    medal: "gold" | "silver" | "bronze";
    averageScore: number;
    mistakes: number;
  }) => void;
  onPrimaryCta: () => void;
}

const MEDAL_LABEL = {
  none: "",
  bronze: "Perunggu",
  silver: "Perak",
  gold: "Emas",
};

export function CookingMamaWorkshop({
  title,
  steps,
  lessonSummary,
  muted,
  primaryCtaLabel,
  knots,
  activeKnotId,
  activeKnot,
  dojoProgress,
  knotStars,
  onSelectKnot,
  onBackToMenu,
  onToggleMute,
  onResetAll,
  onSessionComplete,
  onPrimaryCta,
}: CookingMamaWorkshopProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [sessionKey, setSessionKey] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [assistedFlags, setAssistedFlags] = useState<boolean[]>([]);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [stamp, setStamp] = useState<{ label: string; score: number } | null>(null);
  const [liveHint, setLiveHint] = useState(steps[0]?.coachCue ?? "");
  const [infoOpen, setInfoOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loadTesting, setLoadTesting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [forcedBronze, setForcedBronze] = useState(false);

  const currentStep = steps[stepIdx];
  const resolvedKnot: KnotDefinition = activeKnot ??
    knots.find((k) => k.id === activeKnotId) ?? {
      id: activeKnotId,
      name: title,
      tagline: lessonSummary,
      bestFor: "",
      difficulty: "Pemula",
      steps: [],
      lineSpec: "Monofilamen 12 lb",
      targetLoadKg: 4.5,
    };

  function resetKnot() {
    playClick(muted);
    setStepIdx(0);
    setSessionKey((k) => k + 1);
    setResults([]);
    setAssistedFlags([]);
    setTotalMistakes(0);
    setStamp(null);
    setLiveHint(steps[0]?.coachCue ?? "");
    setLoadTesting(false);
    setFinished(false);
    setForcedBronze(false);
    setInfoOpen(false);
  }

  function handleStepComplete(outcome: {
    mistakes: number;
    zone?: "good" | "perfect";
    assisted?: boolean;
  }) {
    if (!currentStep || stamp || loadTesting || finished) return;
    const graded = gradeStep(
      outcome.mistakes,
      Boolean(outcome.assisted),
      outcome.zone
    );
    const nextResults: StepResult[] = [
      ...results,
      {
        stepId: currentStep.id,
        title: currentStep.title,
        label: graded.label,
        score: graded.score,
      },
    ];
    const nextAssisted = [...assistedFlags, Boolean(outcome.assisted)];
    const nextMistakes = totalMistakes + outcome.mistakes;

    setResults(nextResults);
    setAssistedFlags(nextAssisted);
    setTotalMistakes(nextMistakes);
    setStamp({ label: graded.label, score: graded.score });

    setTimeout(() => {
      setStamp(null);
      if (stepIdx + 1 >= steps.length) {
        // Proceed to Jeremy Wade interactive Load Test before awarding Medal!
        setLoadTesting(true);
      } else {
        const nextIdx = stepIdx + 1;
        setStepIdx(nextIdx);
        setLiveHint(steps[nextIdx].coachCue);
      }
    }, 640);
  }

  function completeSession(overrideBronze = false) {
    setLoadTesting(false);
    setForcedBronze(overrideBronze);
    const final = calculateMedal(results.map((r) => r.score));
    const stars = overrideBronze ? (1 as const) : final.stars;
    const medal = overrideBronze ? ("bronze" as const) : final.medal;
    const avg = overrideBronze ? Math.min(final.averageScore, 65) : final.averageScore;
    playMedalFanfare(muted, medal);
    setFinished(true);
    onSessionComplete({
      stars,
      medal,
      averageScore: avg,
      mistakes: totalMistakes,
    });
  }

  const evaluation = evaluateKnotIntegrity(
    results,
    resolvedKnot.targetLoadKg ?? 4.5,
    assistedFlags
  );
  const rawSummary = calculateMedal(results.map((r) => r.score));
  const finalSummary = forcedBronze
    ? {
        ...rawSummary,
        medal: "bronze" as const,
        stars: 1 as const,
        averageScore: Math.min(rawSummary.averageScore, 65),
        title: "Simpul Cukup (Perlu Latihan)",
      }
    : rawSummary;
  const medalFilter =
    finalSummary.medal === "gold"
      ? ""
      : finalSummary.medal === "silver"
        ? "grayscale contrast-110 brightness-105"
        : "hue-rotate-[-22deg] saturate-125 brightness-90";

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* FULL-BLEED AUTHENTIC STAGE (Dedicated per knot type!) */}
      {!finished && !loadTesting && currentStep && (
        <div className="absolute inset-0 w-full h-full">
          {activeKnotId === "dropper-loop" ? (
            <DropperLoopStage
              key={`${activeKnotId}-${sessionKey}`}
              steps={steps}
              stepIdx={stepIdx}
              muted={muted}
              disabled={Boolean(stamp) || drawerOpen || infoOpen}
              onStepComplete={handleStepComplete}
              onHintChange={(hint) => setLiveHint(hint)}
            />
          ) : activeKnotId === "fg-knot" ? (
            <FgKnotStage
              key={`${activeKnotId}-${sessionKey}`}
              steps={steps}
              stepIdx={stepIdx}
              muted={muted}
              disabled={Boolean(stamp) || drawerOpen || infoOpen}
              onStepComplete={handleStepComplete}
              onHintChange={(hint) => setLiveHint(hint)}
            />
          ) : (
            <ContinuousKnotStage
              key={`${activeKnotId}-${sessionKey}`}
              steps={steps}
              stepIdx={stepIdx}
              muted={muted}
              disabled={Boolean(stamp) || drawerOpen || infoOpen}
              onStepComplete={handleStepComplete}
              onHintChange={(hint) => setLiveHint(hint)}
            />
          )}
        </div>
      )}

      {/* TOP-LEFT FLOATING HUD: Home + Knot Switcher + 5-Dot Step Tracker */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-auto max-w-[calc(100vw-180px)]">
        {onBackToMenu && (
          <button
            type="button"
            onClick={onBackToMenu}
            aria-label="Kembali ke Menu Utama"
            title="Menu Utama"
            className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 backdrop-blur-md border-[#d6b384] text-[#3a2516] flex items-center justify-center shadow-lg cursor-pointer shrink-0"
          >
            <Home className="w-4 h-4 text-[#b45309]" />
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playOpenMenu(muted);
            setInfoOpen(false);
            setDrawerOpen(true);
          }}
          className="btn-game inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#fffaf0]/95 backdrop-blur-md border-[#d6b384] text-[#1c2b36] text-xs sm:text-sm font-black shadow-lg cursor-pointer"
        >
          <Menu className="w-4 h-4 text-[#0284c7] shrink-0" />
          <span className="truncate max-w-[150px] sm:max-w-[220px]">{title}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#5a6c79] shrink-0" />
        </button>

        {!finished && currentStep && (
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#0f172a]/75 backdrop-blur-md border border-white/20 text-white text-xs font-extrabold shadow-lg">
            <span className="inline-flex items-center gap-1">
              {steps.map((s, idx) => {
                const done = Boolean(results[idx]);
                const active = idx === stepIdx;
                return (
                  <span
                    key={s.id}
                    className={`w-2.5 h-2.5 rounded-full transition ${
                      done
                        ? "bg-[#22c55e]"
                        : active
                          ? "bg-[#fbbf24] scale-125 ring-2 ring-white/80"
                          : "bg-white/35"
                    }`}
                  />
                );
              })}
            </span>
            <span className="tabular-nums text-[#fde68a]">
              {stepIdx + 1}/{steps.length}
            </span>
            <span className="truncate max-w-[180px]">{currentStep.title}</span>
          </div>
        )}

        {resolvedKnot.lineSpec && (
          <div className="hidden md:inline-flex items-center px-3 py-1.5 rounded-2xl bg-[#fef3c7]/95 border-2 border-[#f59e0b] text-[#92400e] text-[11px] font-black shadow">
            {resolvedKnot.lineSpec}
          </div>
        )}
      </div>

      {/* TOP-RIGHT FLOATING ICON CONTROLS */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5 pointer-events-auto">
        {!finished && currentStep && (
          <button
            type="button"
            onClick={() => {
              if (infoOpen) {
                playCloseModal(muted);
              } else {
                playHelpChime(muted);
              }
              setDrawerOpen(false);
              setInfoOpen((o) => !o);
            }}
            aria-label="Penjelasan langkah ini"
            title="Ini apa & buat apa?"
            className={`btn-game w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg cursor-pointer ${
              infoOpen
                ? "bg-[#0284c7] border-[#075985] text-white"
                : "bg-[#fffaf0]/95 border-[#d6b384] text-[#0369a1]"
            }`}
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        )}
        <button
          type="button"
          onClick={resetKnot}
          aria-label="Ulangi simpul"
          title="Ulangi simpul ini"
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#1c2b36] flex items-center justify-center shadow-lg cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
          title={muted ? "Aktifkan suara" : "Bisukan suara"}
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#1c2b36] flex items-center justify-center shadow-lg cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-[#64748b]" /> : <Volume2 className="w-4 h-4" />}
        </button>
        {!finished && currentStep && (
          <button
            type="button"
            onClick={() => {
              playClick(muted);
              handleStepComplete({ mistakes: 1, zone: "good", assisted: true });
            }}
            aria-label="Lewati langkah"
            title="Lewati langkah ini"
            className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#475569] flex items-center justify-center shadow-lg cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* BOTTOM-CENTER MINIMAL 1-LINE CUE PILL */}
      {!finished && !loadTesting && liveHint && !infoOpen && !drawerOpen && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(92vw,600px)] flex justify-center">
          <div className="px-4 py-2 rounded-full bg-[#fffaf0]/94 backdrop-blur-md border-2 border-[#d6b384] shadow-xl text-[#1c2b36] text-xs sm:text-sm font-extrabold text-center leading-snug">
            {liveHint}
          </div>
        </div>
      )}

      {/* STAMP POP */}
      {stamp && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="animate-stamp-pop px-8 py-4 rounded-3xl border-4 border-white shadow-2xl bg-[#f59e0b] text-white text-center">
            <p className="text-3xl font-black tracking-wide drop-shadow">{stamp.label}</p>
            <p className="text-xs font-extrabold opacity-95">+{stamp.score} poin</p>
          </div>
        </div>
      )}

      {/* FLOATING "?" STEP EXPLANATION POPOVER */}
      {infoOpen && currentStep && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          onClick={() => {
            playCloseModal(muted);
            setInfoOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl border-3 border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/coach-bang-mancing.jpg"
                  alt="Bang Mancing"
                  className="w-12 h-12 rounded-2xl border-2 border-[#f59e0b] object-cover shrink-0"
                />
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wide text-[#0284c7]">
                    Langkah {stepIdx + 1}/{steps.length}
                  </p>
                  <h3 className="text-base font-black leading-tight">{currentStep.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  setInfoOpen(false);
                }}
                aria-label="Tutup penjelasan"
                className="p-1.5 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
              <span className="px-2 py-0.5 rounded-full bg-[#e0f2fe] text-[#0369a1]">
                Biru = Senar Utama
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#b45309]">
                Oranye = Ujung Senar
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#e2e8f0] text-[#334155]">
                Logam = Kail / Alat
              </span>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              {resolvedKnot.lineNote && (
                <div className="rounded-2xl bg-[#fefce8] border border-[#fde047] p-3 text-[#713f12]">
                  <p className="font-black mb-0.5">🎣 Tips Pro ({resolvedKnot.lineSpec ?? "Senar"})</p>
                  <p>{resolvedKnot.lineNote}</p>
                </div>
              )}
              {currentStep.whatIsIt && (
                <div className="rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] p-3">
                  <p className="font-black text-[#0369a1] mb-0.5">🔍 Ini apa?</p>
                  <p>{currentStep.whatIsIt}</p>
                </div>
              )}
              {currentStep.whyDoIt && (
                <div className="rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] p-3">
                  <p className="font-black text-[#15803d] mb-0.5">🎯 Ini buat apa?</p>
                  <p>{currentStep.whyDoIt}</p>
                </div>
              )}
              {currentStep.ifWrong && (
                <div className="rounded-2xl bg-[#fff7ed] border border-[#fed7aa] p-3">
                  <p className="font-black text-[#c2410c] mb-0.5">⚠️ Kalau salah / dilewat?</p>
                  <p>{currentStep.ifWrong}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playCloseModal(muted);
                setInfoOpen(false);
              }}
              className="btn-game w-full py-2.5 rounded-2xl bg-[#0284c7] border-[#075985] text-white text-xs font-black cursor-pointer"
            >
              Paham, Lanjut Main!
            </button>
          </div>
        </div>
      )}

      {/* FLOATING "PILIH SIMPUL" DRAWER MODAL */}
      {drawerOpen && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => {
            playCloseModal(muted);
            setDrawerOpen(false);
          }}
        >
          <div
            className="w-full max-w-lg rounded-3xl border-3 border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-black">Pilih Simpul</h2>
                <p className="text-xs text-[#5a6c79] font-semibold">
                  Total bintang: {knotStars.earned}/{knotStars.max} ★
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  setDrawerOpen(false);
                }}
                aria-label="Tutup daftar simpul"
                className="p-2 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {knots.map((knot) => {
                const prog = dojoProgress[knot.id];
                const stars = prog?.bestStars ?? 0;
                const medal = prog?.bestMedal ?? "none";
                const isActive = knot.id === activeKnotId;
                return (
                  <button
                    key={knot.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onSelectKnot(knot.id);
                    }}
                    className={`w-full text-left rounded-2xl border-2 p-3.5 transition cursor-pointer flex items-center justify-between gap-3 ${
                      isActive
                        ? "bg-[#e0f2fe] border-[#0284c7]"
                        : "bg-white border-[#e5d3b3] hover:border-[#0284c7]"
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black truncate">{knot.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f4ead8] font-bold shrink-0">
                          {knot.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5a6c79] line-clamp-1">{knot.bestFor}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-0.5 text-[#f59e0b]">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className="w-3.5 h-3.5"
                            fill={n <= stars ? "currentColor" : "none"}
                            opacity={n <= stars ? 1 : 0.28}
                          />
                        ))}
                      </span>
                      {medal !== "none" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-black">
                          {MEDAL_LABEL[medal]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#e5d3b3] flex items-center justify-between gap-2">
              {onBackToMenu ? (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onBackToMenu();
                  }}
                  className="text-xs font-extrabold text-[#0284c7] hover:underline cursor-pointer"
                >
                  &larr; Menu Utama
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onResetAll();
                }}
                className="text-xs font-bold text-[#dc2626] hover:underline cursor-pointer"
              >
                Reset Progres
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE JEREMY WADE LOAD TEST ("UJI TARIK SIMPUL") */}
      {loadTesting && !finished && (
        <KnotLoadTestOverlay
          knot={resolvedKnot}
          evaluation={evaluation}
          muted={muted}
          onPass={() => completeSession(false)}
          onRetry={resetKnot}
          onContinueAnyway={() => completeSession(true)}
        />
      )}

      {/* FLOATING HD MEDAL OVERLAY */}
      {finished && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-3xl border-4 border-[#eab308] bg-[#fffaf0] text-[#1c2b36] p-6 shadow-2xl text-center space-y-4">
            <div className="w-32 h-32 mx-auto animate-stamp-pop flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/medal-gold.png"
                alt={finalSummary.title}
                className={`w-full h-full object-contain drop-shadow-xl ${medalFilter}`}
              />
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-xs px-3 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-extrabold">
                <Award className="w-3.5 h-3.5" />
                Skor {finalSummary.averageScore} / 100
              </span>
              <h3 className="text-2xl font-black">{finalSummary.title}</h3>
              <div className="inline-flex items-center gap-1 text-[#f59e0b]">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className="w-6 h-6"
                    fill={n <= finalSummary.stars ? "currentColor" : "none"}
                    opacity={n <= finalSummary.stars ? 1 : 0.3}
                  />
                ))}
              </div>
              <p className="text-xs text-[#5a6c79] max-w-sm mx-auto">{lessonSummary}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {onBackToMenu && (
                <button
                  type="button"
                  onClick={onBackToMenu}
                  className="btn-game inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#fffaf0] border-[#d6b384] text-[#3a2516] text-xs font-extrabold cursor-pointer"
                >
                  <Home className="w-4 h-4 text-[#b45309]" />
                  Menu Utama
                </button>
              )}
              <button
                type="button"
                onClick={resetKnot}
                className="btn-game inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#f4ead8] border-[#c9ae80] text-[#1c2b36] text-xs font-extrabold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi
              </button>
              <button
                type="button"
                onClick={onPrimaryCta}
                className="btn-game inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] border-[#14532d] text-white text-sm font-black cursor-pointer"
              >
                {primaryCtaLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
