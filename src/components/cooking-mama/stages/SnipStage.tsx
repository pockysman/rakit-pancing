"use client";

import { useRef, useState } from "react";
import { Scissors } from "lucide-react";
import { checkSnipCut } from "@/lib/gesture-engine";
import { playPlaceOk, playSnipCut } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import { GhostHandCue, SNIP_TARGET, VIEW_H, VIEW_W, toSvgPoint } from "./shared";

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
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 242, y: 170 });
  const [snipped, setSnipped] = useState(false);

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
    <div className="space-y-3">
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
            <rect x="0" y="0" width="218" height="30" rx="15" fill="#fffaf0" fillOpacity="0.94" stroke="#ef4444" strokeWidth="2.5" />
            <text x="14" y="20" fill="#b91c1c" fontSize="12" fontWeight="800">
              Geser Gunting / Ketuk Garis
            </text>
          </g>

          {/* Shaded main line & tightened knot */}
          <line x1="68" y1="170" x2="290" y2="170" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
          <rect x="268" y="148" width="52" height="44" rx="16" fill="#f59e0b" stroke="#78350f" strokeWidth="3.5" />
          <path d="M282 152 V188 M294 152 V188 M306 152 V188" stroke="#78350f" strokeWidth="3" opacity="0.6" />

          {/* Tag end */}
          {!snipped ? (
            <line x1="320" y1="170" x2="505" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
          ) : (
            <>
              <line x1="320" y1="170" x2="348" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
              <g className="animate-snip-fall">
                <line x1="356" y1="170" x2="505" y2="170" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
              </g>
            </>
          )}

          {/* Glowing vertical cut zone */}
          <rect x={SNIP_TARGET.x - 18} y={SNIP_TARGET.minY} width="36" height={SNIP_TARGET.maxY - SNIP_TARGET.minY} rx="18" fill="#ef4444" opacity="0.16" />
          <line
            x1={SNIP_TARGET.x}
            y1={SNIP_TARGET.minY}
            x2={SNIP_TARGET.x}
            y2={SNIP_TARGET.maxY}
            stroke="#dc2626"
            strokeWidth="4.5"
            strokeDasharray="9 7"
          />

          <rect x="284" y="66" width="132" height="28" rx="14" fill="#fee2e2" stroke="#dc2626" strokeWidth="2.5" />
          <text x="350" y="85" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="800">
            Garis Potong ✂
          </text>

          {/* Draggable scissor handle */}
          <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`}>
            <circle cx="0" cy="0" r="24" fill="#ffffff" stroke="#dc2626" strokeWidth="4" />
            <text x="0" y="7" textAnchor="middle" fill="#dc2626" fontSize="22" fontWeight="900">
              ✂
            </text>
          </g>

          {!snipped && <GhostHandCue x={SNIP_TARGET.x + 28} y={208} />}

          <rect x="155" y="274" width="290" height="36" rx="18" fill="#fffaf0" fillOpacity="0.94" stroke="#cbd5e1" strokeWidth="2" />
          <text x="300" y="297" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800">
            {snipped ? "Krek! Rapi sekali!" : "Potong sisa senar tepat di garis merah!"}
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
