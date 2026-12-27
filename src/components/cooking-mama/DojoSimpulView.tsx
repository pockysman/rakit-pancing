"use client";

import { ArrowLeft, ArrowRight, Award, Star } from "lucide-react";
import { KNOT_LIST } from "@/data/knots";
import { KnotDiagram } from "@/components/svg/KnotDiagram";
import type { DojoProgress, KnotId } from "@/types/game";

interface DojoSimpulViewProps {
  dojoProgress: Record<string, DojoProgress>;
  onSelectKnot: (knotId: KnotId) => void;
  onBackToHome: () => void;
}

const MEDAL_LABEL = {
  none: "",
  bronze: "Perunggu",
  silver: "Perak",
  gold: "Emas",
};

export function DojoSimpulView({
  dojoProgress,
  onSelectKnot,
  onBackToHome,
}: DojoSimpulViewProps) {
  return (
    <div className="space-y-5">
      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToHome}
            className="btn-game inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Beranda
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-black">Pilih Simpul untuk Dilatih</h2>
            <p className="text-xs text-[var(--fg-muted)]">
              Setiap simpul punya 5 langkah interaktif lengkap dengan penjelasan fungsi alatnya.
            </p>
          </div>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-[#fef3c7] border-2 border-[#f59e0b] text-[#92400e] font-black tabular-nums">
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
              className="bg-[var(--surface)] border-3 border-[var(--border)] hover:border-[#0284c7] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 card-shadow transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black">{knot.name}</h3>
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

                <div className="rounded-xl bg-[#f0f9ff] dark:bg-[#0c2438] border border-[#bae6fd] dark:border-[#1d4ed8]/40 p-2.5 text-xs">
                  <span className="font-black text-[#0369a1] dark:text-[#7dd3fc]">
                    Cocok untuk apa?{" "}
                  </span>
                  <span className="font-semibold text-[var(--fg)]">{knot.bestFor}</span>
                </div>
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
                  onClick={() => onSelectKnot(knot.id)}
                  className="btn-game inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-xs font-black cursor-pointer"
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
