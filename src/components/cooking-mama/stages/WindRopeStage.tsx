"use client";

import { useEffect, useRef, useState } from "react";
import { accumulateWindProgress, createInitialWindState } from "@/lib/gesture-engine";
import {
  applyRopeImpulse,
  buildHelixWrapSegments,
  buildSmoothRopePath,
  createRope,
  findClosestRopeNode,
  stepRopePhysics,
  stepSpring1D,
  type RopeNode,
  type SpringState,
} from "@/lib/rope-physics";
import { playPlaceOk, playWindTick } from "@/lib/sound";
import type { CraftStep, Point2D, WindState } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  GhostHandCue,
  SmoothRopeSvg,
  VIEW_H,
  VIEW_W,
  getAnchorLabel,
  toSvgPoint,
} from "./shared";

interface WindRopeStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
  onHintChange?: (hint: string) => void;
}

const WRAP_START_X = 216;
const LINE_Y = 168;

export function WindRopeStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onHintChange,
}: WindRopeStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const targetTurns = step.targetTurns ?? 5;
  const wrapSpacing = Math.min(26, 148 / Math.max(1, targetTurns));

  const windStateRef = useRef<WindState>(createInitialWindState());
  const turnsDoneRef = useRef(0);
  const turnsFloatRef = useRef(0);
  const grabRef = useRef<{ index: number; x: number; y: number } | null>(null);
  const prevPointerYRef = useRef<number>(LINE_Y - 62);
  const hookSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const stretchSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const wobbleRef = useRef(0);

  // Live flexing 20-node Verlet BLUE main line pinned at hook eye (112, 168) and right edge (554, 168)
  const blueLineRef = useRef<RopeNode[]>(
    createRope({ x: 112, y: LINE_Y }, { x: 554, y: LINE_Y }, 20, true)
  );
  // Pin right end too
  blueLineRef.current[blueLineRef.current.length - 1].pinned = true;

  // Long, flowing 26-node Verlet ORANGE tail (~275px) seamlessly connected to helix attachPoint!
  const tailRef = useRef<RopeNode[]>(
    (() => {
      const nodes: RopeNode[] = [];
      const seg = 11.2;
      for (let i = 0; i < 26; i += 1) {
        const a = -0.35 + (i / 25) * 0.55;
        const px = i === 0 ? WRAP_START_X : nodes[i - 1].x + Math.cos(a) * seg;
        const py = i === 0 ? LINE_Y - 18 : nodes[i - 1].y + Math.sin(a) * seg;
        nodes.push({ x: px, y: py, oldX: px, oldY: py, pinned: i === 0 });
      }
      return nodes;
    })()
  );

  const [bluePath, setBluePath] = useState(() => buildSmoothRopePath(blueLineRef.current));
  const [tailPath, setTailPath] = useState(() => buildSmoothRopePath(tailRef.current));
  const [helixBack, setHelixBack] = useState<string[]>([]);
  const [helixFront, setHelixFront] = useState<string[]>([]);
  const [attachIsFront, setAttachIsFront] = useState(true);
  const [tipPos, setTipPos] = useState<Point2D>(() => {
    const t = tailRef.current[tailRef.current.length - 1];
    return { x: t.x, y: t.y };
  });
  const [hookAngle, setHookAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [turnsDone, setTurnsDone] = useState(0);
  const [wrapCenterX, setWrapCenterX] = useState(WRAP_START_X);
  const [progressPct, setProgressPct] = useState(0);

  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  useEffect(() => {
    onHintChange?.(
      turnsDone === 0
        ? "Pegang senar oranye panjang ini — ayun naik-turun melingkari senar biru!"
        : `Bagus! Lanjut ayun melingkar atas–bawah sampai ${targetTurns} lilitan! (${turnsDone}/${targetTurns})`
    );
  }, [turnsDone, targetTurns, onHintChange]);

  // Unified 60fps physics loop: flexing blue line + 3D helical coils + long whipping orange tail + rocking hook!
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      wobbleRef.current += 0.14;
      const tFloat = turnsFloatRef.current;

      // Compute dynamic stretch based on how far the player pulls the tail from the active wrap
      const activeX = WRAP_START_X + tFloat * wrapSpacing;
      const tip = tailRef.current[tailRef.current.length - 1];
      const pullDist = grabRef.current
        ? Math.hypot(grabRef.current.x - activeX, grabRef.current.y - LINE_Y)
        : 0;
      const targetStretch = grabRef.current ? Math.min(11, Math.max(0, (pullDist - 52) * 0.09)) : 0;
      stepSpring1D(stretchSpringRef.current, targetStretch, 0.15, 0.78);

      // Step flexing blue main line
      const blueNodes = blueLineRef.current;
      stepRopePhysics(blueNodes, {
        segmentLength: (554 - 112) / (blueNodes.length - 1),
        gravity: 0.04,
        damping: 0.88,
        bendingStiffness: 0.24,
        iterations: 12,
        bounds: { minX: 112, maxX: 554, minY: 124, maxY: 212 },
      });

      // Sample vertical flex of blue main line at the active wrap area so helix follows the bow!
      const approxIdx = Math.max(
        1,
        Math.min(
          blueNodes.length - 2,
          Math.round(((activeX - 112) / (554 - 112)) * (blueNodes.length - 1))
        )
      );
      const localLineY = blueNodes[approxIdx].y;

      // Rock the left metallic hook in reaction to the blue line flexing!
      const lineDeflect = localLineY - LINE_Y;
      stepSpring1D(hookSpringRef.current, Math.max(-14, Math.min(14, lineDeflect * 0.55)), 0.14, 0.82);

      // Build seamless continuous 3D diagonal helical coil segments!
      const helix = buildHelixWrapSegments({
        startX: WRAP_START_X,
        centerY: localLineY,
        turnsProgress: tFloat,
        spacing: wrapSpacing,
        radiusY: 22,
        stretchAmp: Math.max(0, stretchSpringRef.current.value),
        wobblePhase: wobbleRef.current,
        pitchX: 6.5,
      });

      // Pin start of long Verlet orange tail seamlessly to the live growing helix head!
      const tailNodes = tailRef.current;
      tailNodes[0].x = helix.attachPoint.x;
      tailNodes[0].y = helix.attachPoint.y;
      tailNodes[0].oldX = helix.attachPoint.x;
      tailNodes[0].oldY = helix.attachPoint.y;
      tailNodes[0].pinned = true;

      stepRopePhysics(tailNodes, {
        segmentLength: 11.2,
        gravity: grabRef.current ? 0.08 : 0.16,
        damping: 0.9,
        bendingStiffness: 0.2,
        iterations: 16,
        grab: grabRef.current,
        bounds: { minX: 28, maxX: 574, minY: 28, maxY: 276 },
      });

      setBluePath(buildSmoothRopePath(blueNodes));
      setTailPath(buildSmoothRopePath(tailNodes));
      setHelixBack(helix.backPaths);
      setHelixFront(helix.frontPaths);
      setAttachIsFront(helix.attachIsFront);
      setTipPos({ x: tip.x, y: tip.y });
      setHookAngle(hookSpringRef.current.value);
      setWrapCenterX(activeX);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [wrapSpacing]);

  function completeOnce() {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    grabRef.current = null;
    setDragging(false);
    playPlaceOk(muted);
    setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 260);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const idx = findClosestRopeNode(tailRef.current, pt, 74);
    const grabIdx = idx >= 2 ? idx : tailRef.current.length - 1;
    e.currentTarget.setPointerCapture(e.pointerId);
    grabRef.current = { index: grabIdx, x: pt.x, y: pt.y };
    prevPointerYRef.current = pt.y;
    setDragging(true);

    const activeCenter = { x: WRAP_START_X + turnsFloatRef.current * wrapSpacing, y: LINE_Y };
    windStateRef.current = accumulateWindProgress(
      windStateRef.current,
      activeCenter,
      pt,
      targetTurns,
      18
    ).nextState;
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!grabRef.current || disabled || doneRef.current) return;
    const rawPt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const pt = {
      x: Math.max(30, Math.min(572, rawPt.x)),
      y: Math.max(30, Math.min(276, rawPt.y)),
    };
    grabRef.current = { index: grabRef.current.index, x: pt.x, y: pt.y };

    // Flex the blue main line vertically in response to the player's sweeping hand!
    const activeX = WRAP_START_X + turnsFloatRef.current * wrapSpacing;
    const dy = pt.y - prevPointerYRef.current;
    prevPointerYRef.current = pt.y;
    if (Math.abs(pt.x - activeX) < 120) {
      applyRopeImpulse(
        blueLineRef.current,
        activeX,
        LINE_Y,
        96,
        0,
        Math.max(-2.2, Math.min(2.2, dy * 0.14))
      );
    }

    const res = accumulateWindProgress(
      windStateRef.current,
      { x: activeX, y: LINE_Y },
      pt,
      targetTurns,
      18
    );
    windStateRef.current = res.nextState;
    turnsFloatRef.current = res.progressRatio * targetTurns;
    setProgressPct(Math.round(res.progressRatio * 100));

    if (res.turnedUp) {
      turnsDoneRef.current = res.turnsCompleted;
      setTurnsDone(res.turnsCompleted);
      playWindTick(muted, res.turnsCompleted);
      // Satisfying tiny tug on the blue line & hook every full wrap!
      applyRopeImpulse(blueLineRef.current, activeX, LINE_Y, 80, 0, -2.6);
      hookSpringRef.current.vel += 1.6;
    }

    if (res.completed) {
      turnsDoneRef.current = targetTurns;
      turnsFloatRef.current = targetTurns;
      setTurnsDone(targetTurns);
      setProgressPct(100);
      completeOnce();
    }
  }

  function handlePointerUp() {
    grabRef.current = null;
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
      {/* Subtle organic up/down swoop hints (NO rigid giant clock circle!) */}
      {turnsDone < targetTurns && (
        <g transform={`translate(${wrapCenterX}, ${LINE_Y})`} className="pointer-events-none" opacity="0.72">
          <path d="M-28 -32 Q0 -58 28 -32" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
          <path d="M28 32 Q0 58 -28 32" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
          <text x="0" y="-62" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">
            ↑ Atas
          </text>
          <text x="0" y="70" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">
            ↓ Bawah
          </text>
        </g>
      )}

      {/* --- LAYER 1: BACK helical coil arcs (visibly diving BEHIND blue main line!) --- */}
      {helixBack.map((d, i) => (
        <SmoothRopeSvg key={`b-${i}`} d={d} color="#b45309" width={8} />
      ))}

      {/* Orange lead connecting anchor eye into start of helical wrap */}
      <path
        d={`M114 ${LINE_Y} Q156 ${LINE_Y - 30} ${WRAP_START_X} ${LINE_Y - 22}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.92"
      />

      {/* --- LAYER 2: Verlet orange tail IF emerging from BEHIND the blue main line --- */}
      {!attachIsFront && <SmoothRopeSvg d={tailPath} color="#d97706" width={8.5} />}

      {/* --- LAYER 3: LIVE FLEXING Verlet Blue Main Line --- */}
      <SmoothRopeSvg d={bluePath} color="#0284c7" width={8} />

      {/* Rocking left anchor hardware (Mata Kail / Lure Ring / Leader U) */}
      <g transform={`rotate(${hookAngle.toFixed(2)} 100 ${LINE_Y})`}>
        <AnchorHardwareArt context={ctx} anchorX={100} anchorY={LINE_Y} />
      </g>

      {/* --- LAYER 4: FRONT helical coil arcs (visibly crossing IN FRONT of blue main line!) --- */}
      {helixFront.map((d, i) => (
        <SmoothRopeSvg key={`f-${i}`} d={d} color="#f59e0b" width={8.5} />
      ))}

      {/* --- LAYER 5: Verlet orange tail IF emerging from IN FRONT of the blue main line --- */}
      {attachIsFront && <SmoothRopeSvg d={tailPath} color="#f59e0b" width={8.5} />}

      {/* Draggable Orange Tip Knob */}
      <g transform={`translate(${tipPos.x}, ${tipPos.y})`} className="pointer-events-none">
        {!dragging && turnsDone < targetTurns && (
          <circle r="24" fill="#f59e0b" opacity="0.28" className="animate-ripple" />
        )}
        <circle r="15" fill={dragging ? "#ea580c" : "#f59e0b"} stroke="#ffffff" strokeWidth="4" />
        <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
          ↻
        </text>
      </g>

      {!dragging && turnsDone === 0 && <GhostHandCue x={tipPos.x + 24} y={tipPos.y + 28} />}

      {/* Crisp Callouts */}
      <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
      <CalloutPill x={498} y={134} text="Senar Utama (Biru)" bg="#0284c7" border="#e0f2fe" />

      {/* Clean Wrap Counter Badge with mini fill bar */}
      <g transform="translate(492, 248)">
        <rect x="-80" y="-22" width="160" height="44" rx="22" fill="#fffaf0" fillOpacity="0.95" stroke="#0284c7" strokeWidth="3" />
        <text x="0" y="-1" textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="900">
          {turnsDone} / {targetTurns} lilitan
        </text>
        <rect x="-56" y="7" width="112" height="7" rx="3.5" fill="#e2e8f0" />
        <rect x="-56" y="7" width={Math.max(0, (progressPct / 100) * 112)} height="7" rx="3.5" fill="#16a34a" />
      </g>
    </svg>
  );
}
