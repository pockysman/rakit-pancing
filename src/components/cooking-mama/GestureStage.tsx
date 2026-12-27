"use client";

import { Sparkles } from "lucide-react";
import { PartIcon } from "@/components/svg/PartIcon";
import { playClick } from "@/lib/sound";
import type { CraftStep } from "@/types/game";
import { NodeTraceStage } from "./stages/NodeTraceStage";
import { WindRopeStage } from "./stages/WindRopeStage";
import { WetCinchStage } from "./stages/WetCinchStage";
import { SnipStage } from "./stages/SnipStage";
import { AttachStage } from "./stages/AttachStage";

interface GestureStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect"; assisted?: boolean }) => void;
  onMistake: (msg: string) => void;
}

export function GestureStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
}: GestureStageProps) {
  return (
    <div className="space-y-2.5">
      {step.type === "wind" && (
        <WindRopeStage step={step} muted={muted} disabled={disabled} onComplete={onComplete} />
      )}
      {step.type === "wet-cinch" && (
        <WetCinchStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onMistake={onMistake}
        />
      )}
      {step.type === "snip" && (
        <SnipStage step={step} muted={muted} disabled={disabled} onComplete={onComplete} />
      )}
      {step.type === "attach" && step.attachVariant !== "hook-bait" && (
        <AttachStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onMistake={onMistake}
        />
      )}
      {(step.type === "thread" ||
        step.type === "tuck" ||
        (step.type === "attach" && step.attachVariant === "hook-bait")) && (
        <NodeTraceStage step={step} muted={muted} disabled={disabled} onComplete={onComplete} />
      )}

      {/* Clean Beginner Helper Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--fg-muted)]">
        <span className="inline-flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[var(--surface)] border border-[var(--border)] inline-flex items-center justify-center shrink-0">
            <PartIcon id={step.componentId} size={20} />
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
            Bisa ketuk tombol, ketuk node, atau seret langsung!
          </span>
        </span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            playClick(muted);
            onComplete({ mistakes: 2, zone: "good", assisted: true });
          }}
          className="underline underline-offset-2 hover:text-[var(--primary)] cursor-pointer disabled:opacity-40"
        >
          Lewati Langkah
        </button>
      </div>
    </div>
  );
}
