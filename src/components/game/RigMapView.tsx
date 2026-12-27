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
      {/* Hero Banner */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 card-shadow">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            Gaya Cooking Mama · Rakit &amp; Ikat Langsung
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
            Praktikkan Langsung Cara Mengikat 8 Rangkaian Pancing!
          </h2>
          <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed">
            Masukkan senar ke lubang, <strong>putar jari/mouse untuk melilit</strong>, selipkan ke loop, basahi &amp; tarik rapat, hingga gunting ujung sisa bersama <strong>Bang Mancing</strong>. Raih <strong>Medali Emas</strong> sebelum Uji Lempar ke Air!
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDojo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
          >
            <Sparkles className="w-4 h-4" />
            Dojo Simpul ({dojoCount}/4)
          </button>
          <button
            type="button"
            onClick={onOpenChallenge}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-bold cursor-pointer transition"
          >
            <Compass className="w-4 h-4" />
            Tantangan Spot ({solvedCount}/8)
          </button>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-bold cursor-pointer transition"
          >
            <BookOpen className="w-4 h-4" />
            Glosarium
          </button>
        </div>
      </div>

      {/* Category Badges Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {badges.map((badge) => (
          <div
            key={badge.category}
            className={`rounded-xl border p-3 flex items-center gap-2.5 transition ${
              badge.unlocked
                ? "bg-[var(--success-bg)] border-[var(--success)]"
                : "bg-[var(--surface)] border-[var(--border)]"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                badge.unlocked
                  ? "bg-[var(--success)] text-white"
                  : "bg-[var(--surface-muted)] text-[var(--fg-muted)]"
              }`}
            >
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{badge.title}</p>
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
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 ${
              filter === "semua"
                ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]"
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
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 ${
                filter === cat
                  ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]"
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

      {/* Rig Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
              className="group text-left bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 flex flex-col justify-between gap-3 transition cursor-pointer card-shadow"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-medium truncate">
                    {rig.categoryLabel}
                  </span>
                  <span className="text-[var(--fg-muted)] font-semibold shrink-0">
                    {rig.difficulty}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-snug group-hover:text-[var(--primary)] transition">
                    {rig.name}
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)] mt-1 leading-relaxed">
                    {rig.summary}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--fg-muted)] truncate">
                    Target: <strong className="text-[var(--fg)]">{rig.targetFish.join(", ")}</strong>
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[var(--warning)] shrink-0"
                    aria-label={`${stars} dari 3 bintang`}
                  >
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className="w-3.5 h-3.5"
                        fill={n <= stars ? "currentColor" : "none"}
                        opacity={n <= stars ? 1 : 0.35}
                      />
                    ))}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[var(--primary)] inline-flex items-center gap-1">
                    {isCompleted ? "Latih Ulang" : "Rakit & Ikat"}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                  {medal !== "none" && (
                    <span className={`inline-flex items-center gap-1 font-bold ${MEDAL_BADGE[medal].color}`}>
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
