"use client";

import { useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { accumulateWindProgress, createInitialWindState } from "@/lib/gesture-engine";
import { playPlaceOk, playWindTick } from "@/lib/sound";
import type { CraftStep, WindState } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  GhostHandCue,
  VIEW_H,
  VIEW_W,
  WIND_CENTER,
  getAnchorLabel,
  toSvgPoint,
} from "./shared";

interface WindRopeStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
}

export function WindRopeStage({
  step,
  muted,
  disabled = false,
  onComplete,
}: WindRopeStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const targetTurns = step.targetTurns ?? 5;

  const [dragging, setDragging] = useState(false);
  const [windState, setWindState] = useState<WindState>(() => createInitialWindState());
  const [turnsDone, setTurnsDone] = useState(0);

  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  function completeOnce() {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    playPlaceOk(muted);
    setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 180);
  }

  function handleTapWind() {
    if (disabled || doneRef.current) return;
    const nextTurns = Math.min(targetTurns, turnsDone + 1);
    setTurnsDone(nextTurns);
    setWindState({
      accumulatedRad: nextTurns * Math.PI * 2,
      lastAngle: ((nextTurns % 4) * Math.PI) / 2,
      direction: 1,
    });
    playWindTick(muted, nextTurns);
    if (nextTurns >= targetTurns) {
      completeOnce();
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setDragging(true);
    setWindState(accumulateWindProgress(windState, WIND_CENTER, pt, targetTurns, 20).nextState);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const res = accumulateWindProgress(windState, WIND_CENTER, pt, targetTurns, 20);
    setWindState(res.nextState);
    if (res.turnedUp) {
      setTurnsDone(res.turnsCompleted);
      playWindTick(muted, res.turnsCompleted);
    }
    if (res.completed) {
      setTurnsDone(targetTurns);
      completeOnce();
    }
  }

  const ratio = Math.min(1, windState.accumulatedRad / (targetTurns * Math.PI * 2));
  const knobAngle = windState.lastAngle ?? -Math.PI / 2;
  const firstCoilX = Math.max(152, 300 - (targetTurns - 1) * 14);

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl border-4 border-[#d6b384] bg-[#fff5e4] overflow-hidden card-shadow select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-auto block select-none touch-none cursor-grab active:cursor-grabbing"
          style={{ touchAction: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          role="application"
          aria-label={step.title}
        >
          <image
            href="/assets/workbench-desk.jpg"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid slice"
          />

          <g transform="translate(14, 14)">
            <rect
              x="0"
              y="0"
              width="228"
              height="30"
              rx="15"
              fill="#fffaf0"
              fillOpacity="0.95"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
            <text x="14" y="20" fill="#b45309" fontSize="12" fontWeight="800">
              Putar Melingkar / Tekan Tombol
            </text>
          </g>

          {/* Shaded main fishing line anchored to the real hardware eye */}
          <line x1="112" y1="169" x2="544" y2="169" stroke="#0c4a6e" strokeWidth="10" strokeLinecap="round" opacity="0.24" />
          <line x1="112" y1="166" x2="544" y2="166" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
          <line x1="112" y1="164" x2="544" y2="164" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" opacity="0.85" />

          {/* Orange lead line connecting anchor eye into coils so players see what wraps around what */}
          <path
            d={`M114 166 Q150 132 ${firstCoilX} 140`}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="5.5"
            strokeDasharray={turnsDone === 0 ? "6 6" : "none"}
            strokeLinecap="round"
            opacity="0.88"
          />

          {/* Real hardware on left */}
          <AnchorHardwareArt context={ctx} anchorX={100} anchorY={166} />

          {/* Live 3D overlapping rope coils */}
          {Array.from({ length: turnsDone }).map((_, idx) => {
            const spacing = Math.min(28, 175 / Math.max(1, targetTurns - 1));
            const startX = 300 - ((targetTurns - 1) * spacing) / 2;
            const cx = startX + idx * spacing;
            return (
              <g key={idx} className="animate-stamp-pop">
                <ellipse cx={cx} cy="169" rx="11" ry="30" fill="none" stroke="#78350f" strokeWidth="11" opacity="0.35" />
                <ellipse cx={cx} cy="166" rx="11" ry="30" fill="none" stroke="#f59e0b" strokeWidth="9" />
                <ellipse cx={cx} cy="166" rx="11" ry="30" fill="none" stroke="#fef3c7" strokeWidth="2.5" opacity="0.7" />
              </g>
            );
          })}

          {/* Spin Orbit Ring */}
          <circle
            cx={WIND_CENTER.x}
            cy={WIND_CENTER.y}
            r="84"
            fill="none"
            stroke="#0284c7"
            strokeWidth="5"
            strokeDasharray="11 9"
            opacity="0.42"
          />
          <circle
            cx={WIND_CENTER.x}
            cy={WIND_CENTER.y}
            r="84"
            fill="none"
            stroke="#16a34a"
            strokeWidth="9"
            strokeDasharray={`${ratio * 527.79} 527.79`}
            strokeLinecap="round"
            transform={`rotate(-90 ${WIND_CENTER.x} ${WIND_CENTER.y})`}
          />

          {/* Orbit Handle Knob */}
          <circle
            cx={WIND_CENTER.x + Math.cos(knobAngle) * 84}
            cy={WIND_CENTER.y + Math.sin(knobAngle) * 84}
            r="17"
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth="4"
          />
          {turnsDone === 0 && (
            <GhostHandCue
              x={WIND_CENTER.x + Math.cos(knobAngle) * 84 + 22}
              y={WIND_CENTER.y + Math.sin(knobAngle) * 84 + 26}
            />
          )}

          {/* Crisp Educational Callouts */}
          <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={300} y={54} text="Ujung Senar (Oranye)" bg="#d97706" border="#fef3c7" />
          <CalloutPill x={498} y={136} text="Senar Utama (Biru)" bg="#0284c7" border="#e0f2fe" />

          {/* Counter Pill */}
          <rect x="218" y="278" width="164" height="42" rx="21" fill="#fffaf0" stroke="#0284c7" strokeWidth="3" />
          <text x="300" y="305" textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="900">
            {turnsDone} / {targetTurns} lilitan
          </text>
        </svg>
      </div>

      {/* Super-Easy 1-Tap Wind Button */}
      <button
        type="button"
        disabled={disabled || turnsDone >= targetTurns}
        onClick={handleTapWind}
        className="btn-game w-full py-3.5 px-4 rounded-2xl bg-[#f59e0b] hover:bg-[#d97706] border-[#b45309] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <RotateCw className="w-5 h-5" />
        {turnsDone >= targetTurns
          ? "Lilitan Lengkap!"
          : `Putar +1 Lilitan (${turnsDone}/${targetTurns})`}
      </button>
    </div>
  );
}
