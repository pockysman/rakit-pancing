"use client";

import type { CoachMood } from "@/types/game";

interface CoachMascotProps {
  mood: CoachMood;
  message: string;
  tip?: string;
}

const MOOD_BADGE: Record<CoachMood, { emoji: string; ring: string }> = {
  ready: { emoji: "👋", ring: "border-[#0284c7]" },
  encourage: { emoji: "💪", ring: "border-[#f59e0b]" },
  happy: { emoji: "👍", ring: "border-[#16a34a]" },
  celebrate: { emoji: "🎉", ring: "border-[#eab308]" },
};

export function CoachMascot({ mood, message, tip }: CoachMascotProps) {
  const badge = MOOD_BADGE[mood];

  return (
    <div className="flex items-start gap-3">
      {/* HD Illustrated Coach Avatar */}
      <div className="relative shrink-0">
        <div
          className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-3 overflow-hidden bg-[#fffaf0] card-shadow transition-transform ${
            mood === "celebrate" ? "scale-105" : ""
          } ${badge.ring}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/coach-bang-mancing.jpg"
            alt="Bang Mancing — Coach Memancing"
            className="w-full h-full object-cover"
          />
        </div>
        <span
          className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[var(--surface)] border-2 border-[var(--border)] flex items-center justify-center text-sm shadow-sm"
          aria-hidden="true"
        >
          {badge.emoji}
        </span>
      </div>

      {/* Cozy Speech Bubble */}
      <div className="flex-1 min-w-0 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 card-shadow space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-extrabold uppercase tracking-wide">
            Bang Mancing
          </span>
          <span className="text-sm font-extrabold text-[var(--fg)] leading-snug">
            {message}
          </span>
        </div>
        {tip && <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{tip}</p>}
      </div>
    </div>
  );
}
