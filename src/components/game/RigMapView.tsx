"use client";

import { useState } from "react";
import { Award, BookOpen, Compass, Star, ArrowRight, Sparkles } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/data/rigs";
import type { CategoryBadge, GameProgress, MedalType, RigCategory, RigDefinition } from "@/types/game";

interface RigMapViewProps {
  rigs: RigDefinition[];
  progress: GameProgress;
  badges: CategoryBadge[];
  onSelectRig: (rigId: string) => void;
  onOpenDojo: () => void;
  onOpenChallenge: () => void;
  onOpenGlossary: () => void;
}

const MEDAL_BADGE: Record<Exclude<MedalType, "none">, { label: string; color: string }> = {
  gold: { label: "Emas", color: "text-[#ca8a04]" },
  silver: { label: "Perak", color: "text-[#64748b]" },
  bronze: { label: "Perunggu", color: "text-[#c2410c]" },
};

const SCENE_THUMB: Record<RigCategory, string> = {
  kolam: "/assets/scene-kolam.jpg",
  sungai: "/assets/scene-sungai.jpg",
  laut: "/assets/scene-laut.jpg",
  casting: "/assets/scene-casting.jpg",
};

export function RigMapView({
  rigs,
  progress,
  badges,
  onSelectRig,
  onOpenDojo,
  onOpenChallenge,
  onOpenGlossary,
}: RigMapViewProps) {
  const [filter, setFilter] = useState<"semua" | RigCategory>("semua");

  const filteredRigs =
    filter === "semua" ? rigs : rigs.filter((rig) => rig.category === filter);

  const solvedCount = progress.solvedChallenges.length;
  const dojoCount = Object.keys(progress.dojoKnots ?? {}).length;

  return (
    <div className="space-y-5">
      {/* Compact Header Strip */}
      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 card-shadow">
        <div className="space-y-1 max-w-xl">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--primary)]">
            Pilih Rangkaian Pancing
          </p>
          <h2 className="text-xl font-black leading-snug">
            8 Level dari Kolam Tenang hingga Casting Rawa
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDojo}
            className="btn-game inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] border-[#b45309] text-[#451a03] text-xs font-extrabold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Dojo Simpul ({dojoCount}/4)
          </button>
          <button
            type="button"
            onClick={onOpenChallenge}
            className="btn-game inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            Tantangan ({solvedCount}/8)
          </button>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="btn-game inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Glosarium
          </button>
        </div>
      </div>

      {/* Category Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {badges.map((badge) => (
          <div
            key={badge.category}
            className={`rounded-2xl border-2 p-3 flex items-center gap-2.5 transition ${
              badge.unlocked
                ? "bg-[var(--success-bg)] border-[var(--success)]"
                : "bg-[var(--surface)] border-[var(--border)]"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                badge.unlocked
                  ? "bg-[var(--success)] text-white"
                  : "bg-[var(--surface-muted)] text-[var(--fg-muted)]"
              }`}
            >
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">{badge.title}</p>
              <p className="text-xs text-[var(--fg-muted)] tabular-nums">
                {badge.completedCount}/{badge.totalCount} selesai
                {badge.unlocked ? " ✓" : ""}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          <button
            type="button"
            onClick={() => setFilter("semua")}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-extrabold border-2 transition cursor-pointer shrink-0 ${
              filter === "semua"
                ? "bg-[var(--primary)] text-white border-[#075985]"
                : "bg-[var(--surface)] text-[var(--fg)] border-[var(--border)] hover:border-[var(--primary)]"
            }`}
          >
            Semua
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-extrabold border-2 transition cursor-pointer shrink-0 ${
                filter === cat
                  ? "bg-[var(--primary)] text-white border-[#075985]"
                  : "bg-[var(--surface)] text-[var(--fg)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--fg-muted)]">
          Menampilkan <strong className="text-[var(--fg)] tabular-nums">{filteredRigs.length}</strong> rangkaian
        </p>
      </div>

      {/* Illustrated Rig Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredRigs.map((rig) => {
          const rp = progress.rigs[rig.id];
          const stars = rp?.bestStars ?? 0;
          const medal = rp?.bestMedal ?? "none";
          const isCompleted = stars > 0;
          return (
            <button
              key={rig.id}
              type="button"
              onClick={() => onSelectRig(rig.id)}
              className="group text-left bg-[var(--surface)] border-3 border-[var(--border)] hover:border-[var(--primary)] rounded-3xl overflow-hidden flex flex-col justify-between transition cursor-pointer card-shadow"
            >
              <div>
                <div className="relative h-28 overflow-hidden bg-[var(--surface-muted)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={SCENE_THUMB[rig.category]}
                    alt={rig.categoryLabel}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#fffaf0]/95 text-[#0f172a] text-xs font-extrabold shadow-sm">
                    {rig.difficulty}
                  </span>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <p className="text-xs font-bold text-[var(--primary)]">{rig.categoryLabel}</p>
                  <h3 className="text-sm font-black leading-snug group-hover:text-[var(--primary)] transition">
                    {rig.name}
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)] leading-relaxed line-clamp-2">
                    {rig.summary}
                  </p>
                </div>
              </div>

              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--fg-muted)] truncate">
                    Target: <strong className="text-[var(--fg)]">{rig.targetFish.join(", ")}</strong>
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[#f59e0b] shrink-0"
                    aria-label={`${stars} dari 3 bintang`}
                  >
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className="w-3.5 h-3.5"
                        fill={n <= stars ? "currentColor" : "none"}
                        opacity={n <= stars ? 1 : 0.3}
                      />
                    ))}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-[var(--primary)] inline-flex items-center gap-1">
                    {isCompleted ? "Latih Ulang" : "Rakit & Ikat"}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                  {medal !== "none" && (
                    <span className={`inline-flex items-center gap-1 font-extrabold ${MEDAL_BADGE[medal].color}`}>
                      <Award className="w-3.5 h-3.5" />
                      {MEDAL_BADGE[medal].label}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
