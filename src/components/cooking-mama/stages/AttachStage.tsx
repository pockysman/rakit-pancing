"use client";

import { useRef, useState } from "react";
import { ArrowUp, Hand } from "lucide-react";
import { playPlaceError, playPlaceOk, playSnipCut } from "@/lib/sound";
import type { CraftStep } from "@/types/game";
import { GhostHandCue, VIEW_H, VIEW_W, toSvgPoint } from "./shared";

interface AttachStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
  onMistake: (msg: string) => void;
}

export function AttachStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
}: AttachStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);

  const [dragging, setDragging] = useState(false);
  const [stopperY, setStopperY] = useState(252);
  const [mistakes, setMistakes] = useState(0);
  const [pinchCount, setPinchCount] = useState(0);

  function snapToDepth() {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    setStopperY(122);
    playPlaceOk(muted);
    setTimeout(() => onComplete({ mistakes, zone: "perfect" }), 200);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (step.attachVariant !== "slide-depth" || disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setDragging(true);
    setStopperY(Math.max(56, Math.min(282, pt.y)));
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || step.attachVariant !== "slide-depth" || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setStopperY(Math.max(56, Math.min(282, pt.y)));
  }

  function handlePointerUp() {
    if (!dragging || step.attachVariant !== "slide-depth") return;
    setDragging(false);
    if (Math.abs(stopperY - 122) <= 32) {
      snapToDepth();
    } else {
      playPlaceError(muted);
      setMistakes((m) => m + 1);
      onMistake("Geser stopper tepat ke pita hijau target!");
    }
  }

  function handlePinch() {
    if (disabled || doneRef.current) return;
    const next = pinchCount + 1;
    playSnipCut(muted);
    setPinchCount(next);
    if (next >= 3) {
      doneRef.current = true;
      playPlaceOk(muted);
      setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 220);
    }
  }

  if (step.attachVariant === "pinch-split") {
    return (
      <div className="space-y-3">
        <div className="relative rounded-2xl border-4 border-[#d6b384] bg-[#fff5e4] overflow-hidden card-shadow select-none">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="w-full h-auto block select-none cursor-pointer"
            onClick={handlePinch}
            role="application"
            aria-label={step.title}
          >
            <image href="/assets/workbench-desk.jpg" x="0" y="0" width={VIEW_W} height={VIEW_H} preserveAspectRatio="xMidYMid slice" />
            <g transform="translate(14, 14)">
              <rect x="0" y="0" width="194" height="30" rx="15" fill="#fffaf0" fillOpacity="0.94" stroke="#0284c7" strokeWidth="2.5" />
              <text x="14" y="20" fill="#0369a1" fontSize="12" fontWeight="800">
                Ketuk untuk Jepit Tang
              </text>
            </g>
            <line x1="300" y1="45" x2="300" y2="295" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
            <g transform="translate(300, 170)">
              <circle cx="0" cy="0" r="38" fill="#64748b" stroke="#f1f5f9" strokeWidth="5" />
              <polygon points={`0,0 ${42 - pinchCount * 12},-22 ${42 - pinchCount * 12},22`} fill="#f5e9d3" />
            </g>
            <rect x={190 + pinchCount * 18} y="144" width="46" height="52" rx="12" fill="#f59e0b" stroke="#78350f" strokeWidth="4" />
            <rect x={364 - pinchCount * 18} y="144" width="46" height="52" rx="12" fill="#f59e0b" stroke="#78350f" strokeWidth="4" />
            {pinchCount < 3 && <GhostHandCue x={300} y={240} />}
            <rect x="210" y="276" width="180" height="36" rx="18" fill="#fffaf0" stroke="#cbd5e1" strokeWidth="2" />
            <text x="300" y="299" textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="800">
              Jepitan: {pinchCount} / 3
            </text>
          </svg>
        </div>

        <button
          type="button"
          disabled={disabled || pinchCount >= 3}
          onClick={handlePinch}
          className="btn-game w-full py-3.5 px-4 rounded-2xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Hand className="w-4 h-4" />
          Jepit Tang Split-Shot ({pinchCount}/3)
        </button>
      </div>
    );
  }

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
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label={step.title}
        >
          <image href="/assets/workbench-desk.jpg" x="0" y="0" width={VIEW_W} height={VIEW_H} preserveAspectRatio="xMidYMid slice" />
          <g transform="translate(14, 14)">
            <rect x="0" y="0" width="212" height="30" rx="15" fill="#fffaf0" fillOpacity="0.94" stroke="#16a34a" strokeWidth="2.5" />
            <text x="14" y="20" fill="#15803d" fontSize="12" fontWeight="800">
              Geser Stopper ke Pita Hijau
            </text>
          </g>

          <line x1="300" y1="44" x2="300" y2="292" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
          <line x1="298" y1="44" x2="298" y2="292" stroke="#e0f2fe" strokeWidth="2" opacity="0.8" />

          {[60, 122, 185, 248].map((y, i) => (
            <g key={y}>
              <line x1="244" y1={y} x2="274" y2={y} stroke="#475569" strokeWidth="3" />
              <rect x="158" y={y - 12} width="80" height="24" rx="12" fill="#fffaf0" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="198" y={y + 5} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700">
                {["0,5 m", step.depthLabel ?? "1,5 m", "2,0 m", "2,5 m"][i]}
              </text>
            </g>
          ))}

          {/* Clickable green target zone */}
          <g onClick={snapToDepth} className="cursor-pointer">
            <rect
              x="262"
              y="92"
              width="76"
              height="60"
              rx="16"
              fill="#16a34a"
              fillOpacity="0.22"
              stroke="#16a34a"
              strokeWidth="4"
              strokeDasharray="8 5"
            />
            <rect x="352" y="106" width="144" height="32" rx="16" fill="#16a34a" />
            <text x="424" y="127" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">
              ← Target {step.depthLabel ?? "1,5 m"}
            </text>
          </g>

          {/* Realistic stopper */}
          <g transform={`translate(300, ${stopperY})`}>
            <ellipse cx="0" cy="4" rx="30" ry="17" fill="#0f172a" opacity="0.25" />
            <ellipse cx="0" cy="0" rx="30" ry="17" fill="#1e293b" stroke="#f59e0b" strokeWidth="4.5" />
            <ellipse cx="0" cy="0" rx="9" ry="5" fill="#e2e8f0" />
          </g>

          {!dragging && Math.abs(stopperY - 122) > 20 && <GhostHandCue x={346} y={stopperY + 14} />}
        </svg>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={snapToDepth}
        className="btn-game w-full py-3.5 px-4 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] border-[#14532d] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <ArrowUp className="w-4 h-4" />
        Geser Pas ke Target {step.depthLabel ?? "1,5 m"}
      </button>
    </div>
  );
}
