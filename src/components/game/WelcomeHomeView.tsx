"use client";

import { BookOpen, Compass, Layers, Play, Sparkles, Star } from "lucide-react";
import { RIGS } from "@/data/rigs";
import type { GameProgress } from "@/types/game";

interface WelcomeHomeViewProps {
  progress: GameProgress;
  totalStars: { earned: number; max: number };
  onStartRig: (rigId: string) => void;
  onOpenMap: () => void;
  onOpenDojo: () => void;
  onOpenChallenge: () => void;
  onOpenGlossary: () => void;
}

export function WelcomeHomeView({
  progress,
  totalStars,
  onStartRig,
  onOpenMap,
  onOpenDojo,
  onOpenChallenge,
  onOpenGlossary,
}: WelcomeHomeViewProps) {
  const nextRig =
    RIGS.find((rig) => (progress.rigs[rig.id]?.bestStars ?? 0) === 0) ?? RIGS[0];
  const isBrandNew = totalStars.earned === 0;
  const dojoCount = Object.keys(progress.dojoKnots ?? {}).length;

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
                Belajar Sambil Main
              </span>
              <h2 className="text-xl sm:text-3xl font-black leading-tight drop-shadow">
                Halo Pemancing! Yuk Rakit &amp; Ikat Pertamamu!
              </h2>
              <p className="text-xs sm:text-sm text-[#e0f2fe] font-medium">
                Tinggal ikuti titik bernomor — gampang banget buat pemula!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartRig(nextRig.id)}
            className="btn-game inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] border-[#b45309] text-[#451a03] text-sm sm:text-base font-black cursor-pointer shadow-xl shrink-0"
          >
            <Play className="w-5 h-5" fill="currentColor" />
            {isBrandNew ? `MULAI: ${nextRig.name}` : `LANJUT: ${nextRig.name}`}
          </button>
        </div>
      </div>

      {/* 3 Simple Visual Game Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onOpenMap}
          className="group text-left rounded-3xl border-3 border-[var(--border)] hover:border-[#0284c7] bg-[var(--surface)] overflow-hidden card-shadow transition cursor-pointer flex flex-col"
        >
          <div className="relative h-36 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/scene-kolam.jpg"
              alt="Peta 8 Rangkaian"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fffaf0]/95 text-[#0369a1] text-xs font-black shadow">
              <Star className="w-3.5 h-3.5 text-[#f59e0b]" fill="currentColor" />
              {totalStars.earned}/{totalStars.max} ★
            </span>
          </div>
          <div className="p-4 space-y-1">
            <h3 className="text-base font-black flex items-center gap-2 group-hover:text-[var(--primary)]">
              <Layers className="w-4 h-4 text-[var(--primary)]" />
              Pilih 8 Rangkaian
            </h3>
            <p className="text-xs text-[var(--fg-muted)]">
              Kolam, sungai, laut, &amp; casting lengkap dengan uji lempar ke air.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenDojo}
          className="group text-left rounded-3xl border-3 border-[var(--border)] hover:border-[#f59e0b] bg-[var(--surface)] overflow-hidden card-shadow transition cursor-pointer flex flex-col"
        >
          <div className="relative h-36 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/workbench-desk.jpg"
              alt="Dojo Simpul"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fffaf0]/95 text-[#b45309] text-xs font-black shadow">
              {dojoCount}/4 Dikuasai
            </span>
          </div>
          <div className="p-4 space-y-1">
            <h3 className="text-base font-black flex items-center gap-2 group-hover:text-[#d97706]">
              <Sparkles className="w-4 h-4 text-[#f59e0b]" />
              Dojo Simpul
            </h3>
            <p className="text-xs text-[var(--fg-muted)]">
              Latih 4 simpul wajib langkah demi langkah sampai dapat Medali Emas!
            </p>
          </div>
        </button>

        <div className="rounded-3xl border-3 border-[var(--border)] bg-[var(--surface)] overflow-hidden card-shadow flex flex-col justify-between">
          <div className="relative h-36 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/scene-laut.jpg"
              alt="Tantangan Spot dan Glosarium"
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#fffaf0]/95 text-[#0369a1] text-xs font-black shadow">
              {progress.solvedChallenges.length}/8 Spot
            </span>
          </div>
          <div className="p-4 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenChallenge}
                className="btn-game flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-xs font-extrabold cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Tantangan Spot
              </button>
              <button
                type="button"
                onClick={onOpenGlossary}
                className="btn-game inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Glosarium
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
