"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { advanceWaypoints } from "@/lib/gesture-engine";
import { playClick, playPlaceOk } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  FishingHookArt,
  GhostHandCue,
  HOOK_BAIT_WAYPOINTS,
  RopePath,
  THREAD_WAYPOINTS,
  TUCK_WAYPOINTS,
  VIEW_H,
  VIEW_W,
  getAnchorLabel,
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
    x: waypoints[0].x - (step.type === "tuck" ? 0 : 42),
    y: waypoints[0].y + (step.type === "tuck" ? 28 : 22),
  });

  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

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
  const currentHint = step.nodeHints?.[wpIdx];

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

          {/* Top instruction badge */}
          <g transform="translate(14, 14)">
            <rect
              x="0"
              y="0"
              width="236"
              height="30"
              rx="15"
              fill="#fffaf0"
              fillOpacity="0.95"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            <text x="14" y="20" fill="#0369a1" fontSize="12" fontWeight="800">
              {step.type === "tuck"
                ? "Selipkan: Ketuk / Seret 1 → 3"
                : step.type === "attach"
                  ? "Kaitkan: Ketuk / Seret 1 → 3"
                  : "Masukkan: Ketuk / Seret 1 → 4"}
            </text>
          </g>

          {/* Contextual Real Hardware Artwork for THREAD mode */}
          {step.type === "thread" && ctx === "hook-eye" && (
            <g>
              {/* Blue main line approaching from the left */}
              <line x1="28" y1="174" x2="120" y2="174" stroke="#0c4a6e" strokeWidth="10" opacity="0.22" strokeLinecap="round" />
              <line x1="28" y1="174" x2="120" y2="174" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
              <line x1="28" y1="172" x2="120" y2="172" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />

              {/* Real cel-shaded hook with Mata Kail aligned at Node 2 (268, 168) */}
              <FishingHookArt eyeX={268} eyeY={168} orientation="vertical" />

              <CalloutPill x={268} y={114} text="Mata Kail" bg="#1e293b" border="#cbd5e1" />
              <CalloutPill x={338} y={248} text="Batang Kail" bg="#334155" border="#cbd5e1" />
              <CalloutPill x={88} y={214} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
              <CalloutPill x={476} y={96} text="Ujung ±15 cm" bg="#d97706" border="#fef3c7" />
            </g>
          )}

          {step.type === "thread" && ctx === "lure-ring" && (
            <g>
              <line x1="28" y1="174" x2="120" y2="174" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
              {/* Colorful minnow lure anchored behind Node 2 */}
              <g transform="translate(268, 168)">
                <path
                  d="M-12 24 C-32 48 -46 82 -26 112 C-6 96 14 70 8 36 Z"
                  fill="#22c55e"
                  stroke="#14532d"
                  strokeWidth="4"
                />
                <circle cx="-12" cy="54" r="5.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="-11" cy="54" r="2.6" fill="#0f172a" />
                <circle cx="0" cy="0" r="30" fill="#ffffff" fillOpacity="0.32" stroke="#334155" strokeWidth="13" />
                <circle cx="0" cy="0" r="30" fill="none" stroke="#e2e8f0" strokeWidth="8" />
              </g>
              <CalloutPill x={268} y={114} text="Cincin Lure" bg="#1e293b" border="#cbd5e1" />
              <CalloutPill x={346} y={248} text="Umpan Lure" bg="#15803d" border="#bbf7d0" />
              <CalloutPill x={88} y={214} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
              <CalloutPill x={476} y={96} text="Ujung ±10 cm" bg="#d97706" border="#fef3c7" />
            </g>
          )}

          {step.type === "thread" && ctx === "mid-line" && (
            <g>
              <path
                d="M42 216 L186 216 C218 216 226 112 268 112 C310 112 318 216 350 216 L556 216"
                fill="none"
                stroke="#0284c7"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M218 190 C226 112 310 112 318 190"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <CalloutPill x={268} y={76} text="Lipatan Tengah Senar" bg="#0284c7" border="#e0f2fe" />
              <CalloutPill x={94} y={252} text="Senar Utama" bg="#0369a1" border="#bae6fd" />
            </g>
          )}

          {step.type === "thread" && ctx === "pe-leader" && (
            <g>
              {/* Thick blue U-bent Shock Leader */}
              <path
                d="M242 292 L242 152 C242 114 294 114 294 152 L294 292"
                fill="none"
                stroke="#0369a1"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M242 292 L242 152 C242 114 294 114 294 152 L294 292"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <CalloutPill x={268} y={84} text="Tekukan U Leader (Biru)" bg="#0369a1" border="#bae6fd" />
              <CalloutPill x={88} y={214} text="Senar PE" bg="#d97706" border="#fef3c7" />
              <CalloutPill x={476} y={96} text="Ujung PE" bg="#d97706" border="#fef3c7" />
            </g>
          )}

          {/* Contextual Real Hardware Artwork for TUCK mode */}
          {step.type === "tuck" && (
            <g>
              {/* Blue main line running right from the hook eye */}
              <line x1="120" y1="173" x2="544" y2="173" stroke="#0c4a6e" strokeWidth="10" opacity="0.22" strokeLinecap="round" />
              <line x1="120" y1="170" x2="544" y2="170" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
              <line x1="120" y1="168" x2="544" y2="168" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />

              {/* Real left-side anchor (Mata Kail / Lure Ring / Leader U) */}
              <AnchorHardwareArt context={ctx} anchorX={104} anchorY={170} />

              {/* 5 neatly stacked orange coils on the main line */}
              {[0, 1, 2, 3, 4].map((i) => {
                const cx = 236 + i * 28;
                return (
                  <g key={i}>
                    <ellipse cx={cx} cy="172" rx="10" ry="26" fill="none" stroke="#78350f" strokeWidth="10" opacity="0.32" />
                    <ellipse cx={cx} cy="170" rx="10" ry="26" fill="none" stroke="#f59e0b" strokeWidth="8" />
                    <ellipse cx={cx} cy="170" rx="10" ry="26" fill="none" stroke="#fef3c7" strokeWidth="2.2" opacity="0.72" />
                  </g>
                );
              })}

              {/* Small Gap #1 right beside Mata Kail (aligned with Node 2 at 176,152) */}
              <ellipse
                cx="176"
                cy="152"
                rx="32"
                ry="34"
                fill="#22c55e"
                fillOpacity="0.18"
                stroke="#16a34a"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
              {/* Big Locking Loop #2 above coils (aligned with Node 3 at 306,98) */}
              <ellipse
                cx="306"
                cy="98"
                rx="56"
                ry="28"
                fill="#22c55e"
                fillOpacity="0.16"
                stroke="#16a34a"
                strokeWidth="4"
                strokeDasharray="8 6"
              />

              <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
              <CalloutPill
                x={172}
                y={82}
                text={ctx === "mid-line" ? "1. Celah Tengah" : "1. Celah Dekat Mata Kail"}
                bg="#15803d"
                border="#bbf7d0"
              />
              <CalloutPill
                x={362}
                y={52}
                text="2. Loop Besar Pengunci"
                bg="#15803d"
                border="#bbf7d0"
              />
              <CalloutPill x={294} y={232} text="Lilitan 5×" bg="#b45309" border="#fef3c7" />
              <CalloutPill x={492} y={142} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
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
            strokeWidth="6.5"
            strokeDasharray="10 10"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Shaded 3D orange rope trail */}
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
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r="31"
                    fill="#0284c7"
                    opacity="0.2"
                    className="animate-ripple"
                  />
                )}
                <circle
                  cx={wp.x}
                  cy={wp.y}
                  r={current ? 24 : 19}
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
            <GhostHandCue x={currentNode.x + 28} y={currentNode.y + 32} />
          )}

          {/* Shaded draggable orange rope tip */}
          <circle
            cx={pointerPos.x}
            cy={pointerPos.y}
            r="10.5"
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth="3.5"
          />

          {/* Bottom live node hint pill */}
          {currentHint && wpIdx < waypoints.length && (
            <g transform="translate(300, 304)">
              <rect
                x="-220"
                y="-19"
                width="440"
                height="38"
                rx="19"
                fill="#fffaf0"
                fillOpacity="0.96"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
              <text x="0" y="6" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="800">
                Titik {wpIdx + 1}/{waypoints.length}: {currentHint}
              </text>
            </g>
          )}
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
          : currentHint
            ? `Titik ${wpIdx + 1}/${waypoints.length}: ${currentHint}`
            : `Ketuk untuk Lanjut ke Titik ${wpIdx + 1} / ${waypoints.length}`}
        <ArrowRight className="w-4 h-4 shrink-0" />
      </button>
    </div>
  );
}
