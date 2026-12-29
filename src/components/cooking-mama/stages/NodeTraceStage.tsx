"use client";

import { useEffect, useRef, useState } from "react";
import {
  buildHelixWrapSegments,
  buildSmoothRopePath,
  findClosestRopeNode,
  findNearestNodeIndex,
  stepRopePhysics,
  stepSpring1D,
  type CircleObstacle,
  type GuidePin,
  type RopeNode,
  type SpringState,
} from "@/lib/rope-physics";
import { playClick, playPlaceOk } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  AnchorHardwareArt,
  CalloutPill,
  FishingHookVerticalBack,
  FishingHookVerticalFront,
  GhostHandCue,
  LURE_SPRITE,
  SmoothRopeSvg,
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
  onHintChange?: (hint: string) => void;
}

const THREAD_ANCHOR: Point2D = { x: 86, y: 174 };
const THREAD_EYE: Point2D = { x: 268, y: 168 };
const THREAD_END: Point2D = { x: 472, y: 152 };

const MIDLINE_PEAK: Point2D = { x: 268, y: 112 };
const MIDLINE_END: Point2D = { x: 468, y: 170 };

const TUCK_ANCHOR: Point2D = { x: 364, y: 178 };
const TUCK_GAP1: Point2D = { x: 176, y: 152 };
const TUCK_LOOP2: Point2D = { x: 306, y: 94 };

export function NodeTraceStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onHintChange,
}: NodeTraceStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const isTuck = step.type === "tuck";
  const isBait = step.type === "attach" && step.attachVariant === "hook-bait";
  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  const nodeCount = 30;
  const segLen = isTuck ? 14.8 : 15.2;

  const hookSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const [hookAngle, setHookAngle] = useState(0);

  // Precomputed 3D helical over/under coils for Step 3 (matching Step 2!)
  const tuckHelix = buildHelixWrapSegments({
    startX: 226,
    centerY: 170,
    turnsProgress: 5,
    spacing: 27,
    radiusY: 22,
    pitchX: 6.5,
  });

  // Initialize nodes spaced at EXACT segLen along a graceful curve (zero initial compression / zig-zag!)
  const createInitialNodes = (): RopeNode[] => {
    const nodes: RopeNode[] = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const t = i / (nodeCount - 1);
      const x = isTuck
        ? TUCK_ANCHOR.x + Math.sin(t * Math.PI * 0.65) * 145
        : THREAD_ANCHOR.x + t * 102;
      const y = isTuck
        ? TUCK_ANCHOR.y + Math.sin(t * Math.PI) * 32 + t * 44
        : THREAD_ANCHOR.y + Math.sin(t * Math.PI) * 18;
      // Compute clean spacing via simple step projection after creation below
      nodes.push({ x, y, oldX: x, oldY: y, pinned: i === 0 });
    }
    // Relax evenly so distance between neighbors starts close to segLen
    const anchor = isTuck ? TUCK_ANCHOR : THREAD_ANCHOR;
    nodes[0] = { x: anchor.x, y: anchor.y, oldX: anchor.x, oldY: anchor.y, pinned: true };
    const startDirAngle = isTuck ? 0.35 : 0.08;
    for (let i = 1; i < nodeCount; i += 1) {
      // Gentle natural nylon arc sloping softly rightward and slightly downward (resting on desk)
      const angle = startDirAngle + Math.sin((i / nodeCount) * Math.PI * 1.1) * (isTuck ? 0.65 : 0.18);
      const prev = nodes[i - 1];
      const nx = Math.max(28, Math.min(572, prev.x + Math.cos(angle) * segLen));
      const ny = Math.max(32, Math.min(286, prev.y + Math.sin(angle) * segLen));
      nodes[i] = { x: nx, y: ny, oldX: nx, oldY: ny, pinned: false };
    }
    return nodes;
  };

  const ropeRef = useRef<RopeNode[]>(
    (() => {
      // Fallback to smooth curve initializer
      const init = createInitialNodes();
      // For thread mode, curl left tail gracefully back toward (155, 196) at exact segLen
      if (!isTuck && !isBait) {
        init[0] = { x: THREAD_ANCHOR.x, y: THREAD_ANCHOR.y, oldX: THREAD_ANCHOR.x, oldY: THREAD_ANCHOR.y, pinned: true };
        for (let i = 1; i < init.length; i += 1) {
          const prev = init[i - 1];
          // Curl gently forward, then down, then right along the desk mat (stays clear of Mata Kail!)
          const angle = i < 6 ? 0.1 : i < 12 ? 0.85 : i < 18 ? 1.35 : -0.25;
          const nx = Math.max(48, Math.min(220, prev.x + Math.cos(angle) * segLen));
          const ny = Math.max(120, Math.min(258, prev.y + Math.sin(angle) * segLen));
          init[i] = { x: nx, y: ny, oldX: nx, oldY: ny, pinned: false };
        }
        // Keep exact rope length cleanly inside [48..220] by relaxing softly with 0 gravity
        stepRopePhysics(init, {
          segmentLength: segLen,
          gravity: 0,
          damping: 0.5,
          bendingStiffness: 0.25,
          iterations: 6,
          bounds: { minX: 46, maxX: 220, minY: 110, maxY: 258 },
        });
        for (const nd of init) {
          nd.oldX = nd.x;
          nd.oldY = nd.y;
        }
      }
      return init;
    })()
  );
  const grabRef = useRef<{ index: number; x: number; y: number } | null>(null);
  const prevTipRef = useRef<Point2D>(
    ropeRef.current[ropeRef.current.length - 1]
  );
  const passed1Ref = useRef(false);

  const [ropePath, setRopePath] = useState(() => buildSmoothRopePath(ropeRef.current));
  const [tipPos, setTipPos] = useState<Point2D>(() => {
    const t = ropeRef.current[ropeRef.current.length - 1];
    return { x: t.x, y: t.y };
  });
  const [grabbing, setGrabbing] = useState(false);
  const [passed1, setPassed1] = useState(false);

  // Sync hint message to floating bottom HUD pill
  useEffect(() => {
    if (!onHintChange) return;
    if (isTuck) {
      onHintChange(
        passed1
          ? "Mantap! Sekarang lengkungkan ujung oranye ke atas menembus Loop Besar Pengunci!"
          : "Pegang & lengkungkan ujung oranye ke kiri menembus Celah Dekat Mata Kail!"
      );
    } else if (isBait) {
      onHintChange("Seret ujung kail menembus punggung umpan ke titik hijau!");
    } else if (ctx === "mid-line") {
      onHintChange(
        passed1
          ? "Tarik ujung senar turun ke kanan untuk membentuk lipatan!"
          : "Angkat & lengkungkan senar melewati puncak tengah!"
      );
    } else if (ctx === "pe-leader") {
      onHintChange(
        passed1
          ? "Tarik ujung PE (oranye) terus ke zona kanan!"
          : "Seret ujung PE menembus tengah tekukan U Leader (biru)!"
      );
    } else if (ctx === "lure-ring") {
      onHintChange(
        passed1
          ? "Keren! Sekarang tarik ujung oranye ke kanan sampai masuk zona Ujung ±10 cm!"
          : "Seret ujung oranye — lengkungkan & dorong masuk menembus Cincin Lure!"
      );
    } else {
      onHintChange(
        passed1
          ? "Keren! Sekarang tarik ujung oranye ke kanan sampai masuk zona Ujung ±15 cm!"
          : "Seret ujung oranye — lengkungkan & dorong masuk menembus lubang Mata Kail!"
      );
    }
  }, [isTuck, isBait, ctx, passed1, onHintChange]);

  // 60fps Verlet Physics Loop
  useEffect(() => {
    let rafId = 0;

    const obstacles: CircleObstacle[] = [];
    if (!isTuck && !isBait && (ctx === "hook-eye" || ctx === "lure-ring")) {
      // Metal top/bottom rim + shank colliders so pushing into the hook genuinely bends the line!
      obstacles.push(
        { x: THREAD_EYE.x, y: THREAD_EYE.y - 40, r: 10 },
        { x: THREAD_EYE.x, y: THREAD_EYE.y + 40, r: 10 },
        { x: THREAD_EYE.x, y: THREAD_EYE.y + 72, r: 10 }
      );
    }

    const tick = () => {
      const nodes = ropeRef.current;
      const guidePins: GuidePin[] = [];

      // Once threaded through the eye / gap, softly pin whichever interior node is nearest the hole
      // so the rope smoothly slides and curves THROUGH the hole as the player pulls!
      if (passed1Ref.current) {
        if (isTuck) {
          const pinIdx = findNearestNodeIndex(nodes, TUCK_GAP1, 2, nodes.length - 3);
          if (pinIdx >= 0) {
            guidePins.push({ index: pinIdx, x: TUCK_GAP1.x, y: TUCK_GAP1.y, strength: 0.65 });
          }
        } else if (ctx === "mid-line") {
          const pinIdx = findNearestNodeIndex(nodes, MIDLINE_PEAK, 2, nodes.length - 3);
          if (pinIdx >= 0) {
            guidePins.push({ index: pinIdx, x: MIDLINE_PEAK.x, y: MIDLINE_PEAK.y, strength: 0.55 });
          }
        } else if (!isBait) {
          const pinIdx = findNearestNodeIndex(nodes, THREAD_EYE, 2, nodes.length - 3);
          if (pinIdx >= 0) {
            guidePins.push({ index: pinIdx, x: THREAD_EYE.x, y: THREAD_EYE.y, strength: 0.7 });
          }
        }
      }

      stepRopePhysics(nodes, {
        segmentLength: segLen,
        gravity: 0.11,
        damping: 0.88,
        bendingStiffness: 0.22,
        iterations: 18,
        grab: grabRef.current,
        obstacles,
        guidePins,
        bounds: { minX: 28, maxX: 572, minY: 28, maxY: 274 },
      });

      const tip = nodes[nodes.length - 1];
      const prev = prevTipRef.current;

      // Gameplay pass-through detection
      if (!doneRef.current && !disabled) {
        if (isTuck) {
          if (!passed1Ref.current) {
            const distGap = Math.hypot(tip.x - TUCK_GAP1.x, tip.y - TUCK_GAP1.y);
            if (distGap <= 38) {
              passed1Ref.current = true;
              setPassed1(true);
              playClick(muted);
            }
          } else {
            const distLoop = Math.hypot(tip.x - TUCK_LOOP2.x, tip.y - TUCK_LOOP2.y);
            if (distLoop <= 48) {
              doneRef.current = true;
              grabRef.current = null;
              setGrabbing(false);
              playPlaceOk(muted);
              setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 220);
            }
          }
        } else if (isBait) {
          const midPt = { x: 296, y: 132 };
          const endPt = { x: 422, y: 170 };
          if (!passed1Ref.current && Math.hypot(tip.x - midPt.x, tip.y - midPt.y) <= 44) {
            passed1Ref.current = true;
            setPassed1(true);
            playClick(muted);
          } else if (passed1Ref.current && Math.hypot(tip.x - endPt.x, tip.y - endPt.y) <= 48) {
            doneRef.current = true;
            grabRef.current = null;
            setGrabbing(false);
            playPlaceOk(muted);
            setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 220);
          }
        } else if (ctx === "mid-line") {
          if (!passed1Ref.current && Math.hypot(tip.x - MIDLINE_PEAK.x, tip.y - MIDLINE_PEAK.y) <= 44) {
            passed1Ref.current = true;
            setPassed1(true);
            playClick(muted);
          } else if (passed1Ref.current && Math.hypot(tip.x - MIDLINE_END.x, tip.y - MIDLINE_END.y) <= 48) {
            doneRef.current = true;
            grabRef.current = null;
            setGrabbing(false);
            playPlaceOk(muted);
            setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 220);
          }
        } else {
          // Thread through eye / lure ring / PE-leader U-bend
          const crossedEyeRight =
            prev.x < THREAD_EYE.x && tip.x >= THREAD_EYE.x && Math.abs(tip.y - THREAD_EYE.y) <= 38;
          const insideEye = Math.hypot(tip.x - THREAD_EYE.x, tip.y - THREAD_EYE.y) <= 34;

          if (!passed1Ref.current && (crossedEyeRight || insideEye)) {
            passed1Ref.current = true;
            setPassed1(true);
            playClick(muted);
          } else if (passed1Ref.current && Math.hypot(tip.x - THREAD_END.x, tip.y - THREAD_END.y) <= 48) {
            doneRef.current = true;
            grabRef.current = null;
            setGrabbing(false);
            playPlaceOk(muted);
            setTimeout(() => onComplete({ mistakes: 0, zone: "perfect" }), 220);
          }
        }
      }

      // Rock the metallic hook when bumped by the rope or pulled through the eye!
      let hookBump = 0;
      for (const obs of obstacles) {
        for (const n of nodes) {
          const d = Math.hypot(n.x - obs.x, n.y - obs.y);
          if (d < obs.r + 3.5) {
            hookBump += (n.x < obs.x ? 1 : -1) * 0.9;
          }
        }
      }
      stepSpring1D(
        hookSpringRef.current,
        Math.max(-14, Math.min(14, hookBump + (passed1Ref.current ? 4 : 0))),
        0.14,
        0.82
      );
      setHookAngle(hookSpringRef.current.value);

      prevTipRef.current = { x: tip.x, y: tip.y };
      setRopePath(buildSmoothRopePath(nodes));
      setTipPos({ x: tip.x, y: tip.y });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [ctx, disabled, isBait, isTuck, muted, onComplete, segLen]);

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const idx = findClosestRopeNode(ropeRef.current, pt, 62);
    if (idx >= 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      grabRef.current = { index: idx, x: pt.x, y: pt.y };
      setGrabbing(true);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!grabRef.current || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    grabRef.current = {
      index: grabRef.current.index,
      x: Math.max(24, Math.min(576, pt.x)),
      y: Math.max(28, Math.min(302, pt.y)),
    };
  }

  function handlePointerUp() {
    grabRef.current = null;
    setGrabbing(false);
  }

  const ropeD = ropePath;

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
      {/* --- BACK LAYER: hardware behind the bending Verlet rope --- */}
      {!isTuck && !isBait && ctx === "hook-eye" && (
        <g transform={`rotate(${hookAngle.toFixed(2)} ${THREAD_EYE.x} ${THREAD_EYE.y})`}>
          <line x1="16" y1="174" x2="88" y2="174" stroke="#0c4a6e" strokeWidth="10" opacity="0.22" strokeLinecap="round" transform={`rotate(${(-hookAngle).toFixed(2)} ${THREAD_EYE.x} ${THREAD_EYE.y})`} />
          <line x1="16" y1="174" x2="88" y2="174" stroke="#0284c7" strokeWidth="7.5" strokeLinecap="round" transform={`rotate(${(-hookAngle).toFixed(2)} ${THREAD_EYE.x} ${THREAD_EYE.y})`} />
          <line x1="16" y1="172" x2="88" y2="172" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${(-hookAngle).toFixed(2)} ${THREAD_EYE.x} ${THREAD_EYE.y})`} />
          <FishingHookVerticalBack eyeX={THREAD_EYE.x} eyeY={THREAD_EYE.y} />
        </g>
      )}

      {!isTuck && !isBait && ctx === "lure-ring" && (
        <g>
          <line x1="16" y1="174" x2="88" y2="174" stroke="#0284c7" strokeWidth="7.5" strokeLinecap="round" />
          <image
            href={LURE_SPRITE.src}
            x={THREAD_EYE.x - LURE_SPRITE.ringNormX * 190}
            y={THREAD_EYE.y - LURE_SPRITE.ringNormY * 190}
            width={190}
            height={190}
            style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.28))" }}
          />
        </g>
      )}

      {!isTuck && !isBait && ctx === "mid-line" && (
        <g>
          <path
            d="M36 216 L186 216 C218 216 226 112 268 112 C310 112 318 216 350 216 L564 216"
            fill="none"
            stroke="#0284c7"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.35"
            strokeDasharray="10 8"
          />
          <circle cx={MIDLINE_PEAK.x} cy={MIDLINE_PEAK.y} r="30" fill={passed1 ? "#22c55e" : "#0284c7"} fillOpacity="0.16" stroke={passed1 ? "#16a34a" : "#0284c7"} strokeWidth="3.5" strokeDasharray="7 5" />
        </g>
      )}

      {!isTuck && !isBait && ctx === "pe-leader" && (
        <g>
          <path d="M242 292 L242 152 C242 114 294 114 294 152 L294 292" fill="none" stroke="#0369a1" strokeWidth="14" strokeLinecap="round" />
          <path d="M242 292 L242 152 C242 114 294 114 294 152 L294 292" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
        </g>
      )}

      {isTuck && (
        <g>
          {/* Back helical coil arcs BEHIND blue main line */}
          {tuckHelix.backPaths.map((d, i) => (
            <SmoothRopeSvg key={`tb-${i}`} d={d} color="#b45309" width={8} />
          ))}
          <line x1="120" y1="173" x2="544" y2="173" stroke="#0c4a6e" strokeWidth="10" opacity="0.22" strokeLinecap="round" />
          <line x1="120" y1="170" x2="544" y2="170" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
          <line x1="120" y1="168" x2="544" y2="168" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
          <AnchorHardwareArt context={ctx} anchorX={104} anchorY={170} />
          {/* Front helical coil arcs IN FRONT of blue main line */}
          {tuckHelix.frontPaths.map((d, i) => (
            <SmoothRopeSvg key={`tf-${i}`} d={d} color="#f59e0b" width={8.5} />
          ))}
          {/* Back halves of the 2 glowing green pass-through loops */}
          <ellipse
            cx={TUCK_GAP1.x}
            cy={TUCK_GAP1.y}
            rx="32"
            ry="34"
            fill={passed1 ? "#22c55e" : "#16a34a"}
            fillOpacity={passed1 ? "0.28" : "0.16"}
            stroke="#16a34a"
            strokeWidth="4"
            strokeDasharray="7 5"
          />
          <ellipse
            cx={TUCK_LOOP2.x}
            cy={TUCK_LOOP2.y}
            rx="56"
            ry="28"
            fill="#22c55e"
            fillOpacity={passed1 ? "0.26" : "0.1"}
            stroke="#16a34a"
            strokeWidth={passed1 ? "5" : "3.5"}
            strokeDasharray="8 6"
          />
        </g>
      )}

      {isBait && (
        <g>
          <ellipse cx="296" cy="176" rx="138" ry="46" fill={step.componentId === "umpan-hidup" ? "#60a5fa" : "#84cc16"} fillOpacity="0.72" stroke={step.componentId === "umpan-hidup" ? "#1e3a8a" : "#365314"} strokeWidth="5" />
          <circle cx="402" cy="166" r="7" fill="#0f172a" />
          <circle cx="400" cy="164" r="2.2" fill="#ffffff" />
          <path d="M158 176 L114 142 L124 176 L114 210 Z" fill={step.componentId === "umpan-hidup" ? "#2563eb" : "#4d7c0f"} stroke={step.componentId === "umpan-hidup" ? "#1e3a8a" : "#365314"} strokeWidth="3.5" />
        </g>
      )}

      {/* Subtle guide hint rings (NOT rigid rails!) */}
      {!isTuck && !isBait && ctx !== "mid-line" && (
        <g className="pointer-events-none">
          {!passed1 && (
            <circle cx={THREAD_EYE.x} cy={THREAD_EYE.y} r="36" fill="#0284c7" fillOpacity="0.1" className="animate-ripple" />
          )}
          <circle
            cx={THREAD_END.x}
            cy={THREAD_END.y}
            r="34"
            fill={passed1 ? "#22c55e" : "#f59e0b"}
            fillOpacity={passed1 ? "0.24" : "0.1"}
            stroke={passed1 ? "#16a34a" : "#d97706"}
            strokeWidth={passed1 ? "4" : "2.5"}
            strokeDasharray="7 5"
          />
          {passed1 && <circle cx={THREAD_END.x} cy={THREAD_END.y} r="42" fill="#22c55e" fillOpacity="0.15" className="animate-ripple" />}
        </g>
      )}

      {!isTuck && !isBait && ctx === "mid-line" && (
        <circle cx={MIDLINE_END.x} cy={MIDLINE_END.y} r="34" fill={passed1 ? "#22c55e" : "#0284c7"} fillOpacity="0.16" stroke={passed1 ? "#16a34a" : "#0284c7"} strokeWidth="3.5" strokeDasharray="7 5" />
      )}

      {/* --- MIDDLE LAYER: Real 60fps Bending Verlet Orange Rope --- */}
      <SmoothRopeSvg d={ropeD} color="#f59e0b" width={8.5} />

      {/* --- FRONT LAYER: rims rendered ON TOP of rope for real pass-through depth --- */}
      {!isTuck && !isBait && ctx === "hook-eye" && (
        <g transform={`rotate(${hookAngle.toFixed(2)} ${THREAD_EYE.x} ${THREAD_EYE.y})`}>
          <FishingHookVerticalFront eyeX={THREAD_EYE.x} eyeY={THREAD_EYE.y} />
        </g>
      )}
      {!isTuck && !isBait && ctx === "lure-ring" && (
        <g className="pointer-events-none">
          <defs>
            <clipPath id="lure-ring-front">
              <rect x={THREAD_EYE.x + 1} y={THREAD_EYE.y - 22} width={28} height={44} />
            </clipPath>
          </defs>
          <image
            href={LURE_SPRITE.src}
            x={THREAD_EYE.x - LURE_SPRITE.ringNormX * 190}
            y={THREAD_EYE.y - LURE_SPRITE.ringNormY * 190}
            width={190}
            height={190}
            clipPath="url(#lure-ring-front)"
          />
        </g>
      )}
      {isTuck && (
        <g className="pointer-events-none">
          <path d={`M${TUCK_GAP1.x} ${TUCK_GAP1.y - 34} A32 34 0 0 0 ${TUCK_GAP1.x} ${TUCK_GAP1.y + 34}`} fill="none" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
          <path d={`M${TUCK_LOOP2.x - 56} ${TUCK_LOOP2.y} A56 28 0 0 0 ${TUCK_LOOP2.x + 56} ${TUCK_LOOP2.y}`} fill="none" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* Crisp Contextual Callouts */}
      {!isTuck && !isBait && ctx === "hook-eye" && (
        <g>
          <CalloutPill x={THREAD_EYE.x} y={114} text="Mata Kail" bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={338} y={248} text="Batang Kail" bg="#334155" border="#cbd5e1" />
          <CalloutPill x={68} y={214} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
          <CalloutPill x={THREAD_END.x} y={102} text={passed1 ? "Tarik ke Sini!" : "Ujung ±15 cm"} bg={passed1 ? "#15803d" : "#d97706"} border="#fef3c7" />
        </g>
      )}
      {!isTuck && !isBait && ctx === "lure-ring" && (
        <g>
          <CalloutPill x={THREAD_EYE.x} y={114} text="Cincin Lure" bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={346} y={248} text="Umpan Lure" bg="#15803d" border="#bbf7d0" />
          <CalloutPill x={68} y={214} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
          <CalloutPill x={THREAD_END.x} y={102} text={passed1 ? "Tarik ke Sini!" : "Ujung ±10 cm"} bg={passed1 ? "#15803d" : "#d97706"} border="#fef3c7" />
        </g>
      )}
      {!isTuck && !isBait && ctx === "mid-line" && (
        <g>
          <CalloutPill x={MIDLINE_PEAK.x} y={68} text="Puncak Lipatan" bg="#0284c7" border="#e0f2fe" />
          <CalloutPill x={MIDLINE_END.x} y={122} text={passed1 ? "Tarik ke Sini!" : "Sisi Kanan"} bg={passed1 ? "#15803d" : "#d97706"} border="#fef3c7" />
        </g>
      )}
      {!isTuck && !isBait && ctx === "pe-leader" && (
        <g>
          <CalloutPill x={THREAD_EYE.x} y={84} text="Tekukan U Leader (Biru)" bg="#0369a1" border="#bae6fd" />
          <CalloutPill x={68} y={214} text="Senar PE" bg="#d97706" border="#fef3c7" />
          <CalloutPill x={THREAD_END.x} y={102} text={passed1 ? "Tarik ke Sini!" : "Ujung PE"} bg={passed1 ? "#15803d" : "#d97706"} border="#fef3c7" />
        </g>
      )}
      {isTuck && (
        <g>
          <CalloutPill x={78} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={172} y={82} text={passed1 ? "✓ Celah Terlewati" : "1. Celah Dekat Mata Kail"} bg="#15803d" border="#bbf7d0" />
          <CalloutPill x={368} y={50} text="2. Loop Besar Pengunci" bg={passed1 ? "#15803d" : "#1e293b"} border="#bbf7d0" />
          <CalloutPill x={294} y={230} text="Lilitan 5×" bg="#b45309" border="#fef3c7" />
          <CalloutPill x={498} y={142} text="Senar Utama" bg="#0284c7" border="#e0f2fe" />
        </g>
      )}

      {/* Draggable Orange Tip Knob */}
      <g transform={`translate(${tipPos.x}, ${tipPos.y})`} className="pointer-events-none">
        {!grabbing && <circle r="24" fill="#f59e0b" opacity="0.28" className="animate-ripple" />}
        <circle r="15" fill={grabbing ? "#ea580c" : "#f59e0b"} stroke="#ffffff" strokeWidth="4" />
        <circle cx="-4" cy="-4" r="3.5" fill="#fef3c7" opacity="0.9" />
      </g>

      {!grabbing && <GhostHandCue x={tipPos.x + 24} y={tipPos.y + 28} />}
    </svg>
  );
}
