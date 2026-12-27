"use client";

import { useRef, useState } from "react";
import { Scissors } from "lucide-react";
import { checkSnipCut } from "@/lib/gesture-engine";
import { playPlaceOk, playSnipCut } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  GhostHandCue,
  SNIP_TARGET,
  VIEW_H,
  VIEW_W,
  getAnchorLabel,
  toSvgPoint,
} from "./shared";

interface SnipStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
}

export function SnipStage({
  step,
  muted,
  disabled = false,
  onComplete,
}: SnipStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const lastRef = useRef<Point2D | null>(null);

  const [dragging, setDragging] = useState(false);
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 298, y: 170 });
  const [snipped, setSnipped] = useState(false);

  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  function triggerCut() {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    setSnipped(true);
    setScissorPos({ x: SNIP_TARGET.x, y: 170 });
    playSnipCut(muted);
    playPlaceOk(muted);
    setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 340);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    lastRef.current = pt;
    setDragging(true);
    setScissorPos(pt);
    if (checkSnipCut(null, pt, SNIP_TARGET)) {
      triggerCut();
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const prev = lastRef.current;
    lastRef.current = pt;
    setScissorPos(pt);
    if (checkSnipCut(prev, pt, SNIP_TARGET)) {
      triggerCut();
    }
  }

  return (
    <div className="space-y-3 select-none">
      <div className="relative rounded-2xl border-4 border-[#d6b384] bg-[#fff5e4] overflow-hidden card-shadow select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-auto block select-none touch-none cursor-pointer"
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
              width="218"
              height="30"
              rx="15"
              fill="#fffaf0"
              fillOpacity="0.95"
              stroke="#ef4444"
              strokeWidth="2.5"
            />
            <text x="14" y="20" fill="#b91c1c" fontSize="12" fontWeight="800">
              Geser Gunting / Ketuk Garis
            </text>
          </g>

          {/* Real hardware anchored on the left */}
          <AnchorHardwareArt context={ctx} anchorX={100} anchorY={170} />

          {/* Main line running up from top of knot to show finished anchor */}
          <line x1="118" y1="170" x2="174" y2="170" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />

          {/* Tightened finished knot */}
          <rect x="172" y="146" width="76" height="48" rx="18" fill="#0284c7" stroke="#0c4a6e" strokeWidth="4" />
          <path d="M190 150 V190 M208 150 V190 M226 150 V190" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />

          {/* 2-3 mm safety gap bracket */}
          <line x1="250" y1="170" x2="348" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
          <path d="M254 202 V212 H346 V202" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />

          {/* Waste tag end to be cut */}
          {!snipped ? (
            <line x1="350" y1="170" x2="528" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
          ) : (
            <g className="animate-snip-fall">
              <line x1="358" y1="170" x2="528" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
            </g>
          )}

          {/* Glowing vertical cut zone */}
          <rect
            x={SNIP_TARGET.x - 18}
            y={SNIP_TARGET.minY}
            width="36"
            height={SNIP_TARGET.maxY - SNIP_TARGET.minY}
            rx="18"
            fill="#ef4444"
            opacity="0.16"
          />
          <line
            x1={SNIP_TARGET.x}
            y1={SNIP_TARGET.minY}
            x2={SNIP_TARGET.x}
            y2={SNIP_TARGET.maxY}
            stroke="#dc2626"
            strokeWidth="4.5"
            strokeDasharray="9 7"
          />

          {/* Clear Educational Callouts */}
          <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={210} y={120} text="Simpul Rapat (Aman)" bg="#0369a1" border="#bae6fd" />
          <CalloutPill x={298} y={232} text="Sisakan 2–3 mm" bg="#15803d" border="#bbf7d0" />
          <CalloutPill x={350} y={76} text="Garis Potong ✂" bg="#dc2626" border="#fecaca" />
          <CalloutPill x={468} y={142} text="Sisa Ujung (Potong)" bg="#b45309" border="#fef3c7" />

          {/* Draggable scissor handle */}
          <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`}>
            <circle cx="0" cy="0" r="24" fill="#ffffff" stroke="#dc2626" strokeWidth="4" />
            <text x="0" y="7" textAnchor="middle" fill="#dc2626" fontSize="22" fontWeight="900">
              ✂
            </text>
          </g>

          {!snipped && <GhostHandCue x={SNIP_TARGET.x + 28} y={208} />}

          <rect x="148" y="278" width="304" height="36" rx="18" fill="#fffaf0" fillOpacity="0.95" stroke="#cbd5e1" strokeWidth="2" />
          <text x="300" y="301" textAnchor="middle" fill="#0f172a" fontSize="13.5" fontWeight="800">
            {snipped ? "Krek! Rapi & aman (sisa 2–3 mm)!" : "Potong sisa senar tepat di garis merah!"}
          </text>
        </svg>
      </div>

      <button
        type="button"
        disabled={disabled || snipped}
        onClick={triggerCut}
        className="btn-game w-full py-3.5 px-4 rounded-2xl bg-[#ef4444] hover:bg-[#dc2626] border-[#991b1b] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <Scissors className="w-5 h-5" />
        {snipped ? "Selesai Dipotong!" : "Potong Sisa Senar!"}
      </button>
    </div>
  );
}
