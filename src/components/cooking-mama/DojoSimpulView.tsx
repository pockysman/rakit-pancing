"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Award, Star } from "lucide-react";
import { KNOT_LIST, KNOTS } from "@/data/knots";
import { DOJO_KNOT_STEPS } from "@/data/craft-steps";
import { KnotDiagram } from "@/components/svg/KnotDiagram";
import { CookingMamaWorkshop } from "@/components/cooking-mama/CookingMamaWorkshop";
import type { DojoProgress, KnotId } from "@/types/game";

interface DojoSimpulViewProps {
  dojoProgress: Record<string, DojoProgress>;
  muted: boolean;
  onCompleteKnot: (
    knotId: KnotId,
    stars: 1 | 2 | 3,
    medal: "bronze" | "silver" | "gold",
    score: number
  ) => void;
  onBackToMap: () => void;
}

const MEDAL_LABEL = {
  none: "",
  bronze: "Perunggu",
  silver: "Perak",
  gold: "Emas",
};

export function DojoSimpulView({
  dojoProgress,
  muted,
  onCompleteKnot,
  onBackToMap,
}: DojoSimpulViewProps) {
  const [activeKnotId, setActiveKnotId] = useState<KnotId | null>(null);

  if (activeKnotId) {
    const knot = KNOTS[activeKnotId];
    const steps = DOJO_KNOT_STEPS[activeKnotId];
    return (
      <CookingMamaWorkshop
        key={knot.id}
        title={`Dojo Simpul: ${knot.name}`}
        subtitle={`Latih 5 babak mengikat · Cocok untuk: ${knot.bestFor}`}
        steps={steps}
        knotIds={[knot.id]}
        lessonSummary={knot.tagline}
        muted={muted}
        primaryCtaLabel="Pilih Simpul Lain"
        onBack={() => setActiveKnotId(null)}
        onSessionComplete={({ stars, medal, averageScore }) => {
          onCompleteKnot(knot.id, stars, medal, averageScore);
        }}
        onPrimaryCta={() => setActiveKnotId(null)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 card-shadow">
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
            <h2 className="text-base sm:text-lg font-extrabold">Dojo Latihan Simpul</h2>
            <p className="text-xs text-[var(--fg-muted)]">
              Latih gerakan tangan 4 simpul wajib ala Cooking Mama sampai meraih Medali Emas!
            </p>
          </div>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold tabular-nums">
          Dikuasai: {Object.keys(dojoProgress).length} / {KNOT_LIST.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {KNOT_LIST.map((knot) => {
          const prog = dojoProgress[knot.id];
          const stars = prog?.bestStars ?? 0;
          const medal = prog?.bestMedal ?? "none";

          return (
            <div
              key={knot.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 flex flex-col justify-between gap-3.5 card-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold">{knot.name}</h3>
                    <p className="text-xs text-[var(--fg-muted)]">{knot.tagline}</p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold shrink-0">
                    {knot.difficulty}
                  </span>
                </div>

                <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-2.5">
                  <KnotDiagram id={knot.id} />
                </div>

                <p className="text-xs font-semibold text-[var(--primary)]">
                  Dipakai untuk: {knot.bestFor}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-0.5 text-[var(--warning)]">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className="w-3.5 h-3.5"
                        fill={n <= stars ? "currentColor" : "none"}
                        opacity={n <= stars ? 1 : 0.35}
                      />
                    ))}
                  </span>
                  {medal !== "none" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--warning-bg)] font-bold">
                      <Award className="w-3 h-3 text-[var(--warning)]" />
                      {MEDAL_LABEL[medal]}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveKnotId(knot.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
                >
                  Latih Ikat Sekarang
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
