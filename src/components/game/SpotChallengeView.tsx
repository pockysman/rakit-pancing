"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, XCircle } from "lucide-react";
import { SPOT_CHALLENGES } from "@/data/challenges";
import { CATEGORY_LABELS } from "@/data/rigs";
import { playPlaceError, playPlaceOk } from "@/lib/sound";

interface SpotChallengeViewProps {
  solvedIds: string[];
  muted: boolean;
  onSolve: (challengeId: string) => void;
  onStartRig: (rigId: string) => void;
  onBackToMap: () => void;
}

export function SpotChallengeView({
  solvedIds,
  muted,
  onSolve,
  onStartRig,
  onBackToMap,
}: SpotChallengeViewProps) {
  const [index, setIndex] = useState(0);
  const [pickedRigId, setPickedRigId] = useState<string | null>(null);

  const challenge = SPOT_CHALLENGES[index];
  const isCorrect = pickedRigId === challenge.correctRigId;
  const isSolved = solvedIds.includes(challenge.id);

  function handleSelect(rigId: string) {
    setPickedRigId(rigId);
    if (rigId === challenge.correctRigId) {
      playPlaceOk(muted);
      onSolve(challenge.id);
    } else {
      playPlaceError(muted);
    }
  }

  function handleMove(nextIdx: number) {
    setIndex(nextIdx);
    setPickedRigId(null);
  }

  return (
    <div className="space-y-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Peta
          </button>
          <div>
            <h2 className="text-sm sm:text-base font-bold flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[var(--primary)]" />
              Mode Tantangan Spot
            </h2>
            <p className="text-xs text-[var(--fg-muted)]">
              Tebak rangkaian terbaik berdasarkan kondisi air dan target ikan.
            </p>
          </div>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold tabular-nums">
          Terpecahkan: {solvedIds.length} / {SPOT_CHALLENGES.length}
        </span>
      </div>

      {/* Scenario Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SPOT_CHALLENGES.map((item, idx) => {
          const active = idx === index;
          const done = solvedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMove(idx)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 ${
                active
                  ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]"
                  : done
                    ? "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]"
                    : "bg-[var(--surface)] text-[var(--fg)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              Spot #{idx + 1} {done ? "✓" : ""}
            </button>
          );
        })}
      </div>

      {/* Active Challenge Card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4 card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[var(--primary)]">
              {CATEGORY_LABELS[challenge.category]} · Skenario {index + 1} dari {SPOT_CHALLENGES.length}
            </span>
            <h3 className="text-lg font-bold">{challenge.title}</h3>
          </div>
          {isSolved && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success)] font-semibold">
              Sudah Terpecahkan ✓
            </span>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[var(--fg)]">{challenge.scenario}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
            <p className="text-[var(--fg-muted)]">Kedalaman</p>
            <p className="font-bold mt-0.5">{challenge.waterDepth}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
            <p className="text-[var(--fg-muted)]">Kondisi Arus</p>
            <p className="font-bold mt-0.5">{challenge.current}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
            <p className="text-[var(--fg-muted)]">Target Ikan</p>
            <p className="font-bold mt-0.5">{challenge.targetFish}</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[var(--fg-muted)]">
            Pilih rangkaian yang paling sesuai:
          </p>
          <div className="grid gap-2.5">
            {challenge.options.map((opt, idx) => {
              const selected = pickedRigId === opt.rigId;
              const rightOpt = opt.rigId === challenge.correctRigId;
              const stateStyle = selected
                ? rightOpt
                  ? "bg-[var(--success-bg)] border-[var(--success)]"
                  : "bg-[var(--error-bg)] border-[var(--error)]"
                : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--primary)]";
              return (
                <button
                  key={opt.rigId}
                  type="button"
                  onClick={() => handleSelect(opt.rigId)}
                  className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                >
                  <span>
                    {String.fromCharCode(65 + idx)}. {opt.label}
                  </span>
                  {selected && rightOpt && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                  )}
                  {selected && !rightOpt && (
                    <XCircle className="w-4 h-4 text-[var(--error)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {pickedRigId && (
          <div
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              isCorrect
                ? "bg-[var(--success-bg)] border-[var(--success)]"
                : "bg-[var(--error-bg)] border-[var(--error)]"
            }`}
          >
            <p className="font-bold mb-1">
              {isCorrect
                ? "Tepat sekali! Pilihanmu cocok dengan kondisi spot."
                : "Kurang tepat — coba cek lagi kondisi arus & target ikannya!"}
            </p>
            {isCorrect && <p>{challenge.explanation}</p>}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => handleMove(index - 1)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              disabled={index === SPOT_CHALLENGES.length - 1}
              onClick={() => handleMove(index + 1)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya →
            </button>
          </div>
          {(isCorrect || isSolved) && (
            <button
              type="button"
              onClick={() => onStartRig(challenge.correctRigId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
            >
              Rakit Rangkaian Ini
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
