"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { KNOTS } from "@/data/knots";
import { KnotDiagram } from "@/components/svg/KnotDiagram";
import type { KnotId } from "@/types/game";

interface KnotModalProps {
  open: boolean;
  rigName: string;
  knotIds: KnotId[];
  onClose: () => void;
}

export function KnotModal({ open, rigName, knotIds, onClose }: KnotModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="knot-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--primary)]">Panduan Simpul Visual</p>
            <h3 id="knot-modal-title" className="text-base font-bold">
              Simpul untuk {rigName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan simpul"
            className="p-1.5 rounded-lg bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer hover:border-[var(--primary)] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {knotIds.map((knotId) => {
            const knot = KNOTS[knotId];
            return (
              <div
                key={knot.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold">{knot.name}</h4>
                    <p className="text-xs text-[var(--fg-muted)]">{knot.tagline}</p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] font-semibold">
                    {knot.difficulty}
                  </span>
                </div>
                <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2.5">
                  <KnotDiagram id={knot.id} />
                </div>
                <ol className="text-xs text-[var(--fg-muted)] list-decimal pl-4 space-y-1.5 leading-relaxed">
                  {knot.steps.map((step, idx) => (
                    <li key={idx} className="text-[var(--fg)]">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
