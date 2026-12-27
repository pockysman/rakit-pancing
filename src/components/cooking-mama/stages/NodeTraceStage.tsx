"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { advanceWaypoints } from "@/lib/gesture-engine";
import { playClick, playPlaceOk } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  GhostHandCue,
  HOOK_BAIT_WAYPOINTS,
  RopePath,
  THREAD_WAYPOINTS,
  TUCK_WAYPOINTS,
  VIEW_H,
  VIEW_W,
  toSvgPoint,
} from "./shared";

interface NodeTraceStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
}

export function NodeTraceStage({
  step,
  muted,
  disabled = false,
  onComplete,
}: NodeTraceStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);

  const waypoints =
    step.type === "tuck"
      ? TUCK_WAYPOINTS
      : step.type === "attach" && step.attachVariant === "hook-bait"
        ? HOOK_BAIT_WAYPOINTS
        : THREAD_WAYPOINTS;

  const [wpIdx, setWpIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pointerPos, setPointerPos] = useState<Point2D>({
    x: waypoints[0].x - 42,
    y: waypoints[0].y + 22,
  });

  function stepToNode(targetIdx: number) {
    if (disabled || doneRef.current || targetIdx !== wpIdx) return;
    const node = waypoints[targetIdx];
    const nextIdx = targetIdx + 1;
    playClick(muted);
    setPointerPos(node);
    setWpIdx(nextIdx);
    if (nextIdx >= waypoints.length) {
      doneRef.current = true;
      playPlaceOk(muted);
      setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 180);
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setDragging(true);
    setPointerPos(pt);
    const res = advanceWaypoints(wpIdx, pt, waypoints, 48);
    if (res.advanced) {
      stepToNode(wpIdx);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setPointerPos(pt);
    const res = advanceWaypoints(wpIdx, pt, waypoints, 48);
    if (res.advanced) {
      stepToNode(wpIdx);
    }
  }

  const linePts = [
    ...waypoints.slice(0, wpIdx).map((p) => `${p.x},${p.y}`),
    `${pointerPos.x},${pointerPos.y}`,
  ].join(" ");

  const currentNode = waypoints[Math.min(wpIdx, waypoints.length - 1)];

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
          <defs>
            <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="45%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>

          <image
            href="/assets/workbench-desk.jpg"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid slice"
          />

          {/* Soft cream focus pill badge */}
          <g transform="translate(14, 14)">
            <rect x="0" y="0" width="212" height="30" rx="15" fill="#fffaf0" fillOpacity="0.94" stroke="#0284c7" strokeWidth="2.5" />
            <text x="14" y="20" fill="#0369a1" fontSize="12" fontWeight="800">
              {step.type === "tuck"
                ? "Selipkan: Ketuk / Seret 1 → 3"
                : step.type === "attach"
                  ? "Kaitkan: Ketuk / Seret 1 → 3"
                  : "Masukkan: Ketuk / Seret 1 → 4"}
            </text>
          </g>

          {/* Artwork for each trace mode */}
          {step.type === "thread" && (
            <g transform="translate(268, 118)">
              <circle cx="0" cy="50" r="38" fill="#ffffff" fillOpacity="0.35" stroke="#475569" strokeWidth="14" />
              <circle cx="0" cy="50" r="38" fill="none" stroke="url(#metalGrad)" strokeWidth="9" />
              <path d="M0 86 V155" stroke="#475569" strokeWidth="13" strokeLinecap="round" />
              <path d="M0 86 V155" stroke="url(#metalGrad)" strokeWidth="8" strokeLinecap="round" />
              <rect x="-56" y="-12" width="112" height="24" rx="12" fill="#0f172a" fillOpacity="0.72" />
              <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                Lubang Alat
              </text>
            </g>
          )}

          {step.type === "tuck" && (
            <g>
              <line x1="72" y1="168" x2="528" y2="168" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
              <line x1="72" y1="168" x2="528" y2="168" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
              <path
                d="M204 168 c12-30 22 30 34 0 c12-30 22 30 34 0 c12-30 22 30 34 0 c12-30 22 30 34 0"
                stroke="#d97706"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
              />
              <ellipse cx="300" cy="108" rx="52" ry="30" fill="#22c55e" fillOpacity="0.14" stroke="#16a34a" strokeWidth="4.5" strokeDasharray="8 6" />
              <rect x="218" y="46" width="164" height="24" rx="12" fill="#15803d" fillOpacity="0.9" />
              <text x="300" y="62" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                Celah &amp; Loop Pengunci
              </text>
            </g>
          )}

          {step.type === "attach" && step.attachVariant === "hook-bait" && (
            <g>
              <ellipse
                cx="296"
                cy="176"
                rx="138"
                ry="46"
                fill={step.componentId === "umpan-hidup" ? "#60a5fa" : "#84cc16"}
                fillOpacity="0.72"
                stroke={step.componentId === "umpan-hidup" ? "#1e3a8a" : "#365314"}
                strokeWidth="5"
              />
              <ellipse cx="290" cy="158" rx="95" ry="12" fill="#ffffff" opacity="0.28" />
              <circle cx="402" cy="166" r="7" fill="#0f172a" />
              <circle cx="400" cy="164" r="2.2" fill="#ffffff" />
              <path
                d="M158 176 L114 142 L124 176 L114 210 Z"
                fill={step.componentId === "umpan-hidup" ? "#2563eb" : "#4d7c0f"}
                stroke={step.componentId === "umpan-hidup" ? "#1e3a8a" : "#365314"}
                strokeWidth="3.5"
              />
            </g>
          )}

          {/* Glowing guide path */}
          <polyline
            points={waypoints.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="#0284c7"
            strokeWidth="7"
            strokeDasharray="10 10"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Shaded 3D rope trail */}
          <RopePath points={linePts} color="#f59e0b" width={8} />

          {/* Big Easy Numbered Nodes */}
          {waypoints.map((wp, idx) => {
            const done = idx < wpIdx;
            const current = idx === wpIdx;
            return (
              <g
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  stepToNode(idx);
                }}
                className="cursor-pointer"
              >
                {current && (
                  <circle cx={wp.x} cy={wp.y} r="32" fill="#0284c7" opacity="0.18" className="animate-ripple" />
                )}
                <circle
                  cx={wp.x}
                  cy={wp.y}
                  r={current ? 26 : 20}
                  fill={done ? "#16a34a" : current ? "#0284c7" : "#ffffff"}
                  stroke={done ? "#14532d" : current ? "#ffffff" : "#94a3b8"}
                  strokeWidth={current ? 4.5 : 3}
                />
                <text
                  x={wp.x}
                  y={wp.y + 6}
                  textAnchor="middle"
                  fill={done || current ? "#ffffff" : "#334155"}
                  fontSize="16"
                  fontWeight="900"
                >
                  {done ? "✓" : idx + 1}
                </text>
              </g>
            );
          })}

          {/* Animated pointing hand cue right on the next node */}
          {wpIdx < waypoints.length && (
            <GhostHandCue x={currentNode.x + 28} y={currentNode.y + 34} />
          )}

          {/* Shaded draggable rope tip */}
          <circle cx={pointerPos.x} cy={pointerPos.y} r="11" fill="#f59e0b" stroke="#ffffff" strokeWidth="3.5" />
        </svg>
      </div>

      {/* Super-Easy 1-Tap Beginner Button */}
      <button
        type="button"
        disabled={disabled || wpIdx >= waypoints.length}
        onClick={() => stepToNode(wpIdx)}
        className="btn-game w-full py-3.5 px-4 rounded-2xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {wpIdx >= waypoints.length
          ? "Selesai! Mantap!"
          : `Ketuk untuk Lanjut ke Titik ${wpIdx + 1} / ${waypoints.length}`}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
