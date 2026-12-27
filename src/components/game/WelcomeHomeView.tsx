"use client";

import { ArrowRight, Award, Play, Sparkles, Star } from "lucide-react";
import { KNOT_LIST } from "@/data/knots";
import { KnotDiagram } from "@/components/svg/KnotDiagram";
import type { GameProgress, KnotId } from "@/types/game";

interface WelcomeHomeViewProps {
  progress: GameProgress;
  knotStars: { earned: number; max: number };
  onStartKnot: (knotId: KnotId) => void;
  onOpenDojo: () => void;
}

const MEDAL_LABEL = {
  none: "",
  bronze: "Perunggu",
  silver: "Perak",
  gold: "Emas",
};

export function WelcomeHomeView({
  progress,
  knotStars,
  onStartKnot,
  onOpenDojo,
}: WelcomeHomeViewProps) {
  const nextKnot =
    KNOT_LIST.find((knot) => (progress.dojoKnots[knot.id]?.bestStars ?? 0) === 0) ??
    KNOT_LIST[0];
  const isBrandNew = knotStars.earned === 0;

  return (
    <div className="space-y-6">
      {/* Big Sunlit HD Hero Card */}
      <div className="relative rounded-3xl border-4 border-[#e5d3b3] dark:border-[#204258] overflow-hidden card-shadow bg-[#1e3a5f]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/hero-lake.jpg"
          alt="Danau memancing Rakit Pancing"
          className="w-full h-[290px] sm:h-[360px] object-cover block"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081724]/92 via-[#081724]/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-end gap-3.5 max-w-2xl">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-[#fde68a] overflow-hidden bg-[#fffaf0] shadow-xl shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/coach-bang-mancing.jpg"
                alt="Bang Mancing"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1 text-white">
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-[#f59e0b] text-[#451a03] font-black uppercase tracking-wide">
                <Sparkles className="w-3 h-3" />
                Sekolah Simpul Pemula
              </span>
              <h2 className="text-xl sm:text-3xl font-black leading-tight drop-shadow">
                Belajar Ikat Simpul Pancing Dari Nol!
              </h2>
              <p className="text-xs sm:text-sm text-[#e0f2fe] font-medium">
                Setiap langkah dijelaskan jelas: ini apa, buat apa, dan cara ikatnya!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartKnot(nextKnot.id)}
            className="btn-game inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] border-[#b45309] text-[#451a03] text-sm sm:text-base font-black cursor-pointer shadow-xl shrink-0"
          >
            <Play className="w-5 h-5" fill="currentColor" />
            {isBrandNew ? `MULAI: ${nextKnot.name}` : `LANJUT: ${nextKnot.name}`}
          </button>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h3 className="text-base sm:text-lg font-black">Pilih 4 Simpul Wajib Pemancing</h3>
          <p className="text-xs text-[var(--fg-muted)]">
            Fokus kuasai simpulnya dulu — tiap babak dilengkapi label alat &amp; penjelasan lengkap.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenDojo}
          className="btn-game inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
        >
          Lihat Semua Simpul ({Object.keys(progress.dojoKnots ?? {}).length}/{KNOT_LIST.length})
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2x2 Visual Knot Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {KNOT_LIST.map((knot) => {
          const prog = progress.dojoKnots[knot.id];
          const stars = prog?.bestStars ?? 0;
          const medal = prog?.bestMedal ?? "none";

          return (
            <div
              key={knot.id}
              className="rounded-3xl border-3 border-[var(--border)] hover:border-[#0284c7] bg-[var(--surface)] p-4 sm:p-5 flex flex-col justify-between gap-3.5 card-shadow transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-black">{knot.name}</h4>
                    <p className="text-xs text-[var(--fg-muted)] leading-relaxed mt-0.5">
                      {knot.tagline}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-extrabold shrink-0">
                    {knot.difficulty}
                  </span>
                </div>

                <div className="rounded-2xl bg-[var(--bg)] border-2 border-[var(--border)] p-2.5">
                  <KnotDiagram id={knot.id} />
                </div>

                <p className="text-xs font-bold text-[#0369a1] dark:text-[#7dd3fc]">
                  Buat apa? <span className="text-[var(--fg)] font-semibold">{knot.bestFor}</span>
                </p>
              </div>

              <div className="pt-3 border-t-2 border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-0.5 text-[#f59e0b]">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className="w-4 h-4"
                        fill={n <= stars ? "currentColor" : "none"}
                        opacity={n <= stars ? 1 : 0.3}
                      />
                    ))}
                  </span>
                  {medal !== "none" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-black">
                      <Award className="w-3 h-3 text-[#d97706]" />
                      {MEDAL_LABEL[medal]}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartKnot(knot.id)}
                  className="btn-game inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-xs font-black cursor-pointer"
                >
                  Latih Simpul Ini
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
