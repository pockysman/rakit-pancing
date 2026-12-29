"use client";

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
  onHintChange?: (hint: string) => void;
}

/** Fullscreen transparent stage dispatcher sitting directly over the wooden workbench. */
export function GestureStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
  onHintChange,
}: GestureStageProps) {
  return (
    <div className="w-full h-full">
      {step.type === "wind" && (
        <WindRopeStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onHintChange={onHintChange}
        />
      )}
      {step.type === "wet-cinch" && (
        <WetCinchStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onMistake={onMistake}
          onHintChange={onHintChange}
        />
      )}
      {step.type === "snip" && (
        <SnipStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onHintChange={onHintChange}
        />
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
        <NodeTraceStage
          step={step}
          muted={muted}
          disabled={disabled}
          onComplete={onComplete}
          onHintChange={onHintChange}
        />
      )}
    </div>
  );
}
