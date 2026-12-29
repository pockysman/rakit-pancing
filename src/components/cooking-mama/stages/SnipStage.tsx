"use client";

import { useEffect, useRef, useState } from "react";
import { checkSnipCut } from "@/lib/gesture-engine";
import {
  applyRopeImpulse,
  buildSmoothRopePath,
  createRope,
  splitRopeAtIndex,
  stepRopePhysics,
  type RopeNode,
} from "@/lib/rope-physics";
import { playPlaceOk, playSnipCut } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  GhostHandCue,
  SNIP_TARGET,
  SmoothRopeSvg,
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
  onHintChange?: (hint: string) => void;
}

const SEG_LEN = 12.2;

export function SnipStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onHintChange,
}: SnipStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const lastRef = useRef<Point2D | null>(null);
  const draggingRef = useRef(false);

  // Longer, livelier 24-node Verlet orange tag end pinned at the tightened knot (248, 170)
  const mainRopeRef = useRef<RopeNode[]>(
    createRope({ x: 248, y: 170 }, { x: 528, y: 170 }, 24, true)
  );
  const cutPieceRef = useRef<RopeNode[] | null>(null);

  const [leftPath, setLeftPath] = useState(() => buildSmoothRopePath(mainRopeRef.current));
  const [cutPath, setCutPath] = useState("");
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 416, y: 86 });
  const [dragging, setDragging] = useState(false);
  const [snipped, setSnipped] = useState(false);

  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  useEffect(() => {
    onHintChange?.(
      snipped
        ? "Krek! Rapi & aman — sisa 2–3 mm menjaga simpul tidak melorot!"
        : "Seret gunting ✂ melewati senar oranye tepat di garis merah!"
    );
  }, [snipped, onHintChange]);

  // 60fps Verlet rope loop (swaying tag end + falling severed piece under gravity!)
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const nodes = mainRopeRef.current;
      // Gently support the far right tip inside the cut zone until snipped,
      // so the rope stays taut/swaying across the red dashed line no matter how long the player takes!
      const supportPins =
        !doneRef.current && nodes.length > 4
          ? [{ index: nodes.length - 1, x: 518, y: 170, strength: 0.25 }]
          : [];

      stepRopePhysics(nodes, {
        segmentLength: SEG_LEN,
        gravity: doneRef.current ? 0.14 : 0.08,
        damping: 0.9,
        bendingStiffness: 0.22,
        iterations: 16,
        guidePins: supportPins,
        bounds: { minX: 20, maxX: 580, minY: 20, maxY: 290 },
      });
      setLeftPath(buildSmoothRopePath(nodes));

      if (cutPieceRef.current) {
        stepRopePhysics(cutPieceRef.current, {
          segmentLength: SEG_LEN,
          gravity: 0.58,
          damping: 0.985,
          bendingStiffness: 0.08,
          iterations: 8,
          bounds: { minX: -120, maxX: 720, minY: -40, maxY: 640 },
        });
        setCutPath(buildSmoothRopePath(cutPieceRef.current));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function triggerCut() {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    draggingRef.current = false;
    setDragging(false);
    setSnipped(true);

    // Find rope node closest to the red cut line x=350 (leave ~2-3 mm stub!)
    const nodes = mainRopeRef.current;
    let bestIdx = Math.min(7, Math.floor(nodes.length * 0.35));
    let bestDist = Infinity;
    for (let i = 3; i < nodes.length - 3; i += 1) {
      const d = Math.abs(nodes[i].x - SNIP_TARGET.x);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    const { left, right } = splitRopeAtIndex(nodes, bestIdx);
    mainRopeRef.current = left;
    cutPieceRef.current = right;
    applyRopeImpulse(left, left[left.length - 1].x, left[left.length - 1].y, 60, -2.5, -3.5);

    playSnipCut(muted);
    playPlaceOk(muted);
    setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 720);
  }

  function checkAndBrush(prev: Point2D | null, pt: Point2D) {
    // Gently push/sway the flexible orange rope when the scissors brush past it!
    if (prev && !doneRef.current) {
      const fx = Math.max(-4, Math.min(4, (pt.x - prev.x) * 0.25));
      const fy = Math.max(-4, Math.min(4, (pt.y - prev.y) * 0.25));
      applyRopeImpulse(mainRopeRef.current, pt.x, pt.y, 44, fx, fy);
    }

    // Slice when scissor crosses the red line zone near the live swaying rope
    const nodes = mainRopeRef.current;
    const nearCutNode = nodes.some(
      (n) => Math.abs(n.x - SNIP_TARGET.x) <= 28 && Math.abs(pt.y - n.y) <= 58
    );
    if (nearCutNode && checkSnipCut(prev, pt, { ...SNIP_TARGET, toleranceX: 28 })) {
      triggerCut();
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    lastRef.current = pt;
    draggingRef.current = true;
    setDragging(true);
    setScissorPos(pt);
    checkAndBrush(null, pt);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!draggingRef.current || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const prev = lastRef.current;
    lastRef.current = pt;
    setScissorPos(pt);
    checkAndBrush(prev, pt);
  }

  function handlePointerUp() {
    draggingRef.current = false;
    setDragging(false);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-full block select-none touch-none cursor-grab active:cursor-grabbing"
      style={{ touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="application"
      aria-label={step.title}
    >
      {/* Real hardware anchored on the left */}
      <AnchorHardwareArt context={ctx} anchorX={100} anchorY={170} />

      {/* Main line running into finished knot */}
      <line x1="118" y1="170" x2="174" y2="170" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />

      {/* Tightened finished knot */}
      <rect x="172" y="146" width="76" height="48" rx="18" fill="#0284c7" stroke="#0c4a6e" strokeWidth="4" />
      <path d="M190 150 V190 M208 150 V190 M226 150 V190" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />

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

      {/* 2-3 mm safety gap bracket */}
      <path d="M254 206 V216 H346 V206" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />

      {/* Live swaying Verlet orange rope (and severed falling piece after cut!) */}
      <SmoothRopeSvg d={leftPath} color="#f59e0b" width={8} />
      {snipped && cutPath && <SmoothRopeSvg d={cutPath} color="#f59e0b" width={8} />}

      {/* Callouts */}
      <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
      <CalloutPill x={210} y={118} text="Simpul Rapat (Aman)" bg="#0369a1" border="#bae6fd" />
      <CalloutPill x={298} y={236} text="Sisakan 2–3 mm" bg="#15803d" border="#bbf7d0" />
      <CalloutPill x={350} y={76} text="Garis Potong ✂" bg="#dc2626" border="#fecaca" />
      <CalloutPill x={482} y={136} text="Sisa Ujung (Potong)" bg="#b45309" border="#fef3c7" />

      {/* Draggable hand-painted vintage brass scissors sprite */}
      <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`} className="pointer-events-none">
        {!dragging && !snipped && (
          <circle r="32" fill="#f59e0b" opacity="0.22" className="animate-ripple" />
        )}
        <g transform="rotate(-12)">
          <image
            href="/assets/sprite-scissors.png"
            x={-48}
            y={-42}
            width={94}
            height={94}
            style={{ filter: "drop-shadow(0 5px 8px rgba(69,26,3,0.32))" }}
          />
        </g>
      </g>

      {!dragging && !snipped && <GhostHandCue x={scissorPos.x + 28} y={scissorPos.y + 34} />}
    </svg>
  );
}
