"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Info,
  RotateCcw,
  Star,
  Timer,
} from "lucide-react";
import { calculateMedal, gradeStep } from "@/lib/gesture-engine";
import { playMedalFanfare } from "@/lib/sound";
import { CoachMascot } from "@/components/cooking-mama/CoachMascot";
import { GestureStage } from "@/components/cooking-mama/GestureStage";
import { KnotModal } from "@/components/game/KnotModal";
import type { CoachMood, CraftStep, KnotId, StepResult } from "@/types/game";

interface CookingMamaWorkshopProps {
  title: string;
  subtitle: string;
  steps: CraftStep[];
  knotIds: KnotId[];
  lessonSummary: string;
  muted: boolean;
  primaryCtaLabel: string;
  onBack: () => void;
  onSessionComplete: (summary: {
    stars: 1 | 2 | 3;
    medal: "gold" | "silver" | "bronze";
    averageScore: number;
    mistakes: number;
  }) => void;
  onPrimaryCta: () => void;
}

export function CookingMamaWorkshop({
  title,
  subtitle,
  steps,
  knotIds,
  lessonSummary,
  muted,
  primaryCtaLabel,
  onBack,
  onSessionComplete,
  onPrimaryCta,
}: CookingMamaWorkshopProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepKey, setStepKey] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [timerMode, setTimerMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(steps[0]?.timerSeconds ?? 20);
  const [timedOut, setTimedOut] = useState(false);
  const [stamp, setStamp] = useState<{ label: string; score: number } | null>(null);
  const [coachMood, setCoachMood] = useState<CoachMood>("ready");
  const [coachMessage, setCoachMessage] = useState(steps[0]?.coachCue ?? "");
  const [knotOpen, setKnotOpen] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentStep = steps[stepIdx];

  useEffect(() => {
    if (!timerMode || finished || stamp || !currentStep) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimedOut(true);
          setCoachMood("encourage");
          setCoachMessage("Waktu habis! Tenang, selesaikan pelan-pelan ya.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerMode, finished, stamp, currentStep]);

  function resetAll() {
    setStepIdx(0);
    setStepKey((k) => k + 1);
    setResults([]);
    setTotalMistakes(0);
    setTimeLeft(steps[0]?.timerSeconds ?? 20);
    setTimedOut(false);
    setStamp(null);
    setCoachMood("ready");
    setCoachMessage(steps[0]?.coachCue ?? "");
    setFinished(false);
  }

  function handleStepComplete(outcome: {
    mistakes: number;
    zone?: "good" | "perfect";
    assisted?: boolean;
  }) {
    if (!currentStep || stamp || finished) return;
    const graded = gradeStep(
      outcome.mistakes,
      timedOut || Boolean(outcome.assisted),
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
    const nextMistakes = totalMistakes + outcome.mistakes;

    setResults(nextResults);
    setTotalMistakes(nextMistakes);
    setCoachMood(graded.mood);
    setCoachMessage(
      graded.label === "SEMPURNA!"
        ? "Luar biasa! Rapi sekali!"
        : graded.label === "BAGUS!"
          ? "Mantap, hampir sempurna!"
          : "Oke, lanjut babak berikutnya!"
    );
    setStamp({ label: graded.label, score: graded.score });

    setTimeout(() => {
      setStamp(null);
      if (stepIdx + 1 >= steps.length) {
        const final = calculateMedal(nextResults.map((r) => r.score));
        playMedalFanfare(muted, final.medal);
        setCoachMood("celebrate");
        setCoachMessage(`Hebat! Kamu meraih ${final.title}`);
        setFinished(true);
        onSessionComplete({
          stars: final.stars,
          medal: final.medal,
          averageScore: final.averageScore,
          mistakes: nextMistakes,
        });
      } else {
        const nextIdx = stepIdx + 1;
        setStepIdx(nextIdx);
        setStepKey((k) => k + 1);
        setTimeLeft(steps[nextIdx].timerSeconds);
        setTimedOut(false);
        setCoachMood("ready");
        setCoachMessage(steps[nextIdx].coachCue);
      }
    }, 780);
  }

  const finalSummary = calculateMedal(results.map((r) => r.score));
  const medalFilter =
    finalSummary.medal === "gold"
      ? ""
      : finalSummary.medal === "silver"
        ? "grayscale contrast-110 brightness-105"
        : "hue-rotate-[-22deg] saturate-125 brightness-90";

  return (
    <div className="space-y-4">
      {/* Workshop Top Bar */}
      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="btn-game inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold truncate">{title}</h2>
            <p className="text-xs text-[var(--fg-muted)] truncate">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !timerMode;
              setTimerMode(next);
              if (next && currentStep) {
                setTimeLeft(currentStep.timerSeconds);
                setTimedOut(false);
              }
            }}
            className={`btn-game inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              timerMode
                ? "bg-[#fef3c7] border-[#d97706] text-[#92400e]"
                : "bg-[var(--surface-muted)] border-[var(--border-strong)] text-[var(--fg-muted)]"
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            {timerMode ? "Mode Timer: ON" : "Mode Santai"}
          </button>
          <button
            type="button"
            onClick={() => setKnotOpen(true)}
            className="btn-game inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            Info Simpul
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="btn-game inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        </div>
      </div>

      {/* Clear Visual Step Roadmap */}
      <div className="grid grid-cols-5 gap-2">
        {steps.map((s, idx) => {
          const done = results[idx];
          const active = !finished && idx === stepIdx;
          return (
            <div
              key={s.id}
              className={`rounded-2xl border-2 px-2 py-2 text-center transition ${
                done
                  ? "bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]"
                  : active
                    ? "bg-[var(--primary)] border-[#075985] text-white shadow-md scale-[1.02]"
                    : "bg-[var(--surface)] border-[var(--border)] opacity-60"
              }`}
            >
              <p className="text-xs font-black tabular-nums">
                {done ? "✓ Selesai" : `Langkah ${idx + 1}`}
              </p>
              <p className="text-xs font-bold truncate hidden sm:block mt-0.5">
                {s.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Timer Bar */}
      {timerMode && !finished && currentStep && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[var(--fg-muted)]">Waktu Langkah {stepIdx + 1}</span>
            <span className={`tabular-nums ${timeLeft <= 5 ? "text-[var(--error)]" : ""}`}>
              {timeLeft} detik
            </span>
          </div>
          <div className="h-3 rounded-full bg-[var(--surface-muted)] overflow-hidden border-2 border-[var(--border)]">
            <div
              className={`h-full transition-all duration-700 ${
                timeLeft <= 5 ? "bg-[var(--error)]" : "bg-[#f59e0b]"
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, (timeLeft / currentStep.timerSeconds) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Active Stage vs HD Medal Summary */}
      {!finished && currentStep ? (
        <div className="relative space-y-3">
          <CoachMascot mood={coachMood} message={coachMessage} tip={currentStep.tip} />

          {/* Clear Color Legend Strip */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 px-3.5 py-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] text-xs font-extrabold card-shadow">
            <span className="text-[var(--fg-muted)] uppercase tracking-wide text-[11px]">
              Kunci Warna:
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0369a1] dark:text-[#7dd3fc]">
              <span className="w-3 h-3 rounded-full bg-[#0284c7] ring-2 ring-[#bae6fd] shrink-0" />
              Biru = Senar Utama (ke joran)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#b45309] dark:text-[#fcd34d]">
              <span className="w-3 h-3 rounded-full bg-[#f59e0b] ring-2 ring-[#fef3c7] shrink-0" />
              Oranye = Ujung Senar (yang diikat)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--fg)]">
              <span className="w-3 h-3 rounded-full bg-[#64748b] ring-2 ring-[#cbd5e1] shrink-0" />
              Logam = Mata Kail / Alat
            </span>
          </div>

          <GestureStage
            key={`${currentStep.id}-${stepKey}`}
            step={currentStep}
            muted={muted}
            disabled={Boolean(stamp)}
            onComplete={handleStepComplete}
            onMistake={(msg) => {
              setCoachMood("encourage");
              setCoachMessage(msg);
            }}
          />

          {/* Always-Open Beginner Explanation Card ("Ini Apa & Buat Apa?") */}
          {(currentStep.whatIsIt || currentStep.whyDoIt || currentStep.ifWrong) && (
            <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 space-y-2.5 card-shadow">
              <p className="text-xs font-black uppercase tracking-wide text-[var(--primary)]">
                Penjelasan Langkah {stepIdx + 1}: {currentStep.title}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {currentStep.whatIsIt && (
                  <div className="rounded-xl bg-[#f0f9ff] dark:bg-[#0c2438] border border-[#bae6fd] dark:border-[#1d4ed8]/40 p-3 space-y-1">
                    <p className="text-xs font-black text-[#0369a1] dark:text-[#7dd3fc]">
                      🔍 Ini apa?
                    </p>
                    <p className="text-xs text-[var(--fg)] leading-relaxed">
                      {currentStep.whatIsIt}
                    </p>
                  </div>
                )}
                {currentStep.whyDoIt && (
                  <div className="rounded-xl bg-[#f0fdf4] dark:bg-[#0d2818] border border-[#bbf7d0] dark:border-[#16a34a]/40 p-3 space-y-1">
                    <p className="text-xs font-black text-[#15803d] dark:text-[#86efac]">
                      🎯 Ini buat apa?
                    </p>
                    <p className="text-xs text-[var(--fg)] leading-relaxed">
                      {currentStep.whyDoIt}
                    </p>
                  </div>
                )}
                {currentStep.ifWrong && (
                  <div className="rounded-xl bg-[#fff7ed] dark:bg-[#2c1a0a] border border-[#fed7aa] dark:border-[#ea580c]/40 p-3 space-y-1">
                    <p className="text-xs font-black text-[#c2410c] dark:text-[#fdba74]">
                      ⚠️ Kalau salah / dilewat?
                    </p>
                    <p className="text-xs text-[var(--fg)] leading-relaxed">
                      {currentStep.ifWrong}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {stamp && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="animate-stamp-pop px-8 py-4 rounded-3xl border-4 border-white shadow-2xl bg-[#f59e0b] text-white text-center">
                <p className="text-3xl font-black tracking-wide drop-shadow">
                  {stamp.label}
                </p>
                <p className="text-xs font-extrabold opacity-95">+{stamp.score} poin</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[var(--surface)] border-4 border-[#eab308] rounded-3xl p-5 sm:p-7 space-y-5 card-shadow">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-3xl border-4 border-[#fef3c7] bg-[#fffaf0] overflow-hidden shrink-0 animate-stamp-pop shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/medal-gold.jpg"
                alt={finalSummary.title}
                className={`w-full h-full object-cover ${medalFilter}`}
              />
            </div>
            <div className="text-center sm:text-left space-y-2 flex-1">
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#fef3c7] text-[#92400e] font-extrabold">
                <Award className="w-3.5 h-3.5" />
                Skor Rata-rata: {finalSummary.averageScore} / 100
              </span>
              <h3 className="text-2xl sm:text-3xl font-black">{finalSummary.title}</h3>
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
              <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed">
                {lessonSummary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {results.map((r, i) => (
              <div
                key={r.stepId}
                className="rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] p-3 text-xs space-y-0.5"
              >
                <p className="font-bold text-[var(--fg-muted)] truncate">
                  {i + 1}. {r.title}
                </p>
                <p className="font-black flex items-center gap-1 text-[var(--success)]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {r.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t-2 border-[var(--border)]">
            <button
              type="button"
              onClick={resetAll}
              className="btn-game inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Demi Emas
            </button>
            <button
              type="button"
              onClick={onPrimaryCta}
              className="btn-game inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] border-[#14532d] text-white text-sm font-black cursor-pointer"
            >
              {primaryCtaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <KnotModal
        open={knotOpen}
        rigName={title}
        knotIds={knotIds}
        onClose={() => setKnotOpen(false)}
      />
    </div>
  );
}
