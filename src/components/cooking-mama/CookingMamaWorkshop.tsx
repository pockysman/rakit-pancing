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

  // Countdown timer when Mode Timer is active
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
    const graded = gradeStep(outcome.mistakes, timedOut || Boolean(outcome.assisted), outcome.zone);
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
        ? "Luar biasa! Gerakanmu rapi sekali!"
        : graded.label === "BAGUS!"
          ? "Mantap, hampir sempurna!"
          : "Oke lanjut ke babak berikutnya!"
    );
    setStamp({ label: graded.label, score: graded.score });

    setTimeout(() => {
      setStamp(null);
      if (stepIdx + 1 >= steps.length) {
        const final = calculateMedal(nextResults.map((r) => r.score));
        playMedalFanfare(muted, final.medal);
        setCoachMood("celebrate");
        setCoachMessage(`Hebat! Kamu meraih ${final.title}!`);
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
    }, 820);
  }

  const finalSummary = calculateMedal(results.map((r) => r.score));
  const medalColors = {
    gold: { ring: "#eab308", fill: "#fde047", text: "#854d0e" },
    silver: { ring: "#94a3b8", fill: "#e2e8f0", text: "#334155" },
    bronze: { ring: "#c2410c", fill: "#fdba74", text: "#7c2d12" },
  }[finalSummary.medal];

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate">{title}</h2>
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
              timerMode
                ? "bg-[var(--warning-bg)] border-[var(--warning)] text-[var(--fg)]"
                : "bg-[var(--surface-muted)] border-[var(--border)] text-[var(--fg-muted)]"
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            {timerMode ? "Mode Timer: ON" : "Mode Santai"}
          </button>
          <button
            type="button"
            onClick={() => setKnotOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition"
          >
            <Info className="w-3.5 h-3.5" />
            Info Simpul
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        </div>
      </div>

      {/* Step Progress Strip */}
      <div className="grid grid-cols-5 gap-2">
        {steps.map((s, idx) => {
          const done = results[idx];
          const active = !finished && idx === stepIdx;
          return (
            <div
              key={s.id}
              className={`rounded-xl border px-2 py-2 text-center transition ${
                done
                  ? "bg-[var(--success-bg)] border-[var(--success)]"
                  : active
                    ? "bg-[var(--surface)] border-[var(--primary)] ring-1 ring-[var(--primary)]"
                    : "bg-[var(--surface)] border-[var(--border)] opacity-60"
              }`}
            >
              <p className="text-xs font-extrabold tabular-nums">
                {done ? "✓" : idx + 1}
              </p>
              <p className="text-xs font-semibold truncate hidden sm:block">
                {s.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Timer Bar (Optional Cooking Mama Challenge) */}
      {timerMode && !finished && currentStep && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--fg-muted)]">Waktu Babak {stepIdx + 1}</span>
            <span className={`tabular-nums ${timeLeft <= 5 ? "text-[var(--error)] font-bold" : ""}`}>
              {timeLeft} detik
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--surface-muted)] overflow-hidden border border-[var(--border)]">
            <div
              className={`h-full transition-all duration-700 ${
                timeLeft <= 5 ? "bg-[var(--error)]" : "bg-[var(--primary)]"
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, (timeLeft / currentStep.timerSeconds) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Active Crafting View vs Medal Card */}
      {!finished && currentStep ? (
        <div className="relative space-y-3">
          <CoachMascot
            mood={coachMood}
            message={coachMessage}
            tip={currentStep.tip}
          />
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

          {/* SEMPURNA! Stamp Overlay */}
          {stamp && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="animate-stamp-pop px-7 py-4 rounded-2xl border-4 border-white shadow-2xl bg-[var(--primary)] text-white text-center">
                <p className="text-2xl sm:text-3xl font-extrabold tracking-wide">
                  {stamp.label}
                </p>
                <p className="text-xs font-bold opacity-90">+{stamp.score} poin</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Medal Summary Card */
        <div className="bg-[var(--surface)] border-2 border-[var(--warning)] rounded-2xl p-5 sm:p-6 space-y-5 card-shadow">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-28 h-28 shrink-0 animate-stamp-pop">
              <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
                <path d="M36 8 L46 42 L26 42 L18 8 Z" fill="#0284c7" />
                <path d="M64 8 L54 42 L74 42 L82 8 Z" fill="#0369a1" />
                <circle cx="50" cy="60" r="30" fill={medalColors.fill} stroke={medalColors.ring} strokeWidth="6" />
                <circle cx="50" cy="60" r="22" fill="none" stroke={medalColors.text} strokeWidth="2" strokeDasharray="4 3" />
                <text x="50" y="67" textAnchor="middle" fill={medalColors.text} fontSize="22" fontWeight="900">
                  ★
                </text>
              </svg>
            </div>
            <div className="text-center sm:text-left space-y-2 flex-1">
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[var(--warning-bg)] font-bold">
                <Award className="w-3.5 h-3.5 text-[var(--warning)]" />
                Skor Rata-rata: {finalSummary.averageScore} / 100
              </span>
              <h3 className="text-2xl font-extrabold">{finalSummary.title}</h3>
              <div className="inline-flex items-center gap-1 text-[var(--warning)]">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className="w-5 h-5"
                    fill={n <= finalSummary.stars ? "currentColor" : "none"}
                    opacity={n <= finalSummary.stars ? 1 : 0.35}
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
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs space-y-0.5"
              >
                <p className="font-semibold text-[var(--fg-muted)] truncate">
                  {i + 1}. {r.title}
                </p>
                <p className="font-extrabold flex items-center gap-1 text-[var(--success)]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {r.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer hover:border-[var(--primary)] transition"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Demi Emas
            </button>
            <button
              type="button"
              onClick={onPrimaryCta}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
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
