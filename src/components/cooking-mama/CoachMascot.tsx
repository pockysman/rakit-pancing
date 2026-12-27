"use client";

import type { CoachMood } from "@/types/game";

interface CoachMascotProps {
  mood: CoachMood;
  message: string;
  tip?: string;
}

export function CoachMascot({ mood, message, tip }: CoachMascotProps) {
  const accent =
    mood === "celebrate"
      ? "border-[var(--warning)] bg-[var(--warning-bg)]"
      : mood === "happy"
        ? "border-[var(--success)] bg-[var(--success-bg)]"
        : mood === "encourage"
          ? "border-[var(--primary)] bg-[var(--surface-muted)]"
          : "border-[var(--border)] bg-[var(--surface-muted)]";

  return (
    <div className="flex items-start gap-3">
      {/* Expressive Angler Coach Avatar */}
      <div
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden transition-transform ${
          mood === "celebrate" ? "scale-105" : ""
        } ${accent}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14">
          {/* Shirt / Vest */}
          <path d="M12 62 C14 47 22 44 32 44 C42 44 50 47 52 62 Z" fill="#0f766e" />
          <path d="M24 46 L32 54 L40 46" fill="#fef3c7" />
          {/* Head */}
          <circle cx="32" cy="31" r="14" fill="#fde2b8" stroke="#92400e" strokeWidth="1.4" />
          {/* Bucket hat */}
          <path d="M14 23 C18 10 46 10 50 23 Z" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
          <ellipse cx="32" cy="23" rx="22" ry="5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
          {/* Hat band */}
          <path d="M18 20 Q32 23 46 20" stroke="#0284c7" strokeWidth="2.5" fill="none" />
          {/* Eyes by mood */}
          {mood === "celebrate" || mood === "happy" ? (
            <>
              <path d="M24 30 Q27 26 30 30" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M34 30 Q37 26 40 30" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="27" cy="30" r="2.2" fill="#1e293b" />
              <circle cx="37" cy="30" r="2.2" fill="#1e293b" />
            </>
          )}
          {/* Rosy cheeks */}
          <circle cx="23" cy="34" r="2.4" fill="#fb7185" opacity="0.45" />
          <circle cx="41" cy="34" r="2.4" fill="#fb7185" opacity="0.45" />
          {/* Mouth */}
          {mood === "celebrate" ? (
            <path d="M25 36 Q32 43 39 36 Z" fill="#e11d48" />
          ) : mood === "encourage" ? (
            <path d="M27 37 Q32 39 37 37" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M26 35 Q32 41 38 35" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          )}
        </svg>
      </div>

      {/* Speech Bubble */}
      <div className="flex-1 min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 card-shadow space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--primary)]">
            Bang Mancing
          </span>
          <span className="text-xs font-bold text-[var(--fg)]">{message}</span>
        </div>
        {tip && <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{tip}</p>}
      </div>
    </div>
  );
}
