"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Scissors } from "lucide-react";
import {
  accumulateWindProgress,
  checkSnipCut,
  createInitialWindState,
} from "@/lib/gesture-engine";
import {
  playClick,
  playPlaceOk,
  playSnipCut,
  playWaterDrop,
  playWindTick,
} from "@/lib/sound";
import type { CraftStep, Point2D, WindState } from "@/types/game";
import {
  CalloutPill,
  GhostHandCue,
  SmoothRopeSvg,
  VIEW_H,
  VIEW_W,
  toSvgPoint,
} from "./stages/shared";

interface DropperLoopStageProps {
  steps: CraftStep[];
  stepIdx: number;
  muted: boolean;
  disabled?: boolean;
  onStepComplete: (outcome: {
    mistakes: number;
    zone?: "good" | "perfect";
    assisted?: boolean;
  }) => void;
  onHintChange?: (hint: string) => void;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  r: number;
}

const LINE_Y = 204;
const CX = 300;
const LEFT_END_X = 48;
const RIGHT_END_X = 552;

/**
 * Dedicated authentic Dropper Loop (Cabang T) stage:
 * - NO left hook, NO orange tag end!
 * - 1 continuous blue main line spanning left-to-right.
 * - Step 1: Lift the center to form a mid-line fold/loop.
 * - Step 2: Twist both sides 5× to create braided X-crossings + open Center Gap.
 * - Step 3: Pull the top crest of the loop THROUGH the Center Gap.
 * - Step 4: Wet the twists (2 drops), then hold-pull left & right sides to lock a rigid T-branch.
 * - Step 5: Either snip 1 side of the loop for a single dropper line OR keep it intact (Loop-to-Loop)!
 */
export function DropperLoopStage({
  steps,
  stepIdx,
  muted,
  disabled = false,
  onStepComplete,
  onHintChange,
}: DropperLoopStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const currentStep = steps[stepIdx] ?? steps[0];
  const windStep = steps.find((s) => s.type === "wind");
  const targetTurns = windStep?.targetTurns ?? 5;

  const stepIdxRef = useRef(stepIdx);
  const disabledRef = useRef(disabled);
  const mutedRef = useRef(muted);
  const doneRef = useRef(false);
  stepIdxRef.current = stepIdx;
  disabledRef.current = disabled;
  mutedRef.current = muted;

  // Step 1: fold height (0 = flat line, 1 = full tall loop)
  const [foldProgress, setFoldProgress] = useState(0);
  const foldDraggingRef = useRef(false);

  // Step 2: twist crossings around center gap
  const [twists, setTwists] = useState(0);
  const [twistPct, setTwistPct] = useState(0);
  const windStateRef = useRef<WindState>(createInitialWindState());
  const twistingRef = useRef(false);

  // Step 3: pull top crest through center gap (0 = top, 1 = through gap)
  const [tuckProgress, setTuckProgress] = useState(0);
  const tuckDraggingRef = useRef(false);

  // Step 4: wet (2 drops) + dual-side pull tension (0..100%)
  const [wetDrops, setWetDrops] = useState(0);
  const [pullPct, setPullPct] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const pullingRef = useRef(false);
  const pullPctRef = useRef(0);
  const lastTickStepRef = useRef(0);

  // Step 5: optional snip on one side of T-branch OR keep intact loop
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 404, y: 92 });
  const prevScissorRef = useRef<Point2D | null>(null);
  const scissorDragRef = useRef(false);
  const [snippedSide, setSnippedSide] = useState(false);
  const [keptIntact, setKeptIntact] = useState(false);

  // Water splash VFX
  const [splashes, setSplashes] = useState<SplashDrop[]>([]);
  const splashRef = useRef<SplashDrop[]>([]);

  // Reset per-step state cleanly when navigating or skipping
  useEffect(() => {
    doneRef.current = false;
    foldDraggingRef.current = false;
    twistingRef.current = false;
    tuckDraggingRef.current = false;
    pullingRef.current = false;
    scissorDragRef.current = false;
    setIsPulling(false);

    if (stepIdx === 0) {
      setFoldProgress(0);
    } else if (stepIdx === 1) {
      setFoldProgress(1);
      setTwists(0);
      setTwistPct(0);
      windStateRef.current = createInitialWindState();
    } else if (stepIdx === 2) {
      setFoldProgress(1);
      setTwists(targetTurns);
      setTwistPct(100);
      setTuckProgress(0);
    } else if (stepIdx === 3) {
      setFoldProgress(1);
      setTwists(targetTurns);
      setTuckProgress(1);
      setWetDrops(0);
      setPullPct(0);
      pullPctRef.current = 0;
      lastTickStepRef.current = 0;
    } else if (stepIdx === 4) {
      setFoldProgress(1);
      setTwists(targetTurns);
      setTuckProgress(1);
      setWetDrops(2);
      setPullPct(100);
      pullPctRef.current = 100;
      setScissorPos({ x: 404, y: 92 });
      setSnippedSide(false);
      setKeptIntact(false);
    }
  }, [stepIdx, targetTurns]);

  // Splash physics loop
  useEffect(() => {
    if (splashes.length === 0) return;
    const id = requestAnimationFrame(() => {
      splashRef.current = splashRef.current
        .map((d) => ({
          ...d,
          x: d.x + d.vx,
          y: d.y + d.vy,
          vy: d.vy + 0.22,
          life: d.life - 0.032,
        }))
        .filter((d) => d.life > 0);
      setSplashes([...splashRef.current]);
    });
    return () => cancelAnimationFrame(id);
  }, [splashes]);

  const finishStep = useCallback(
    (outcome: { mistakes: number; zone?: "good" | "perfect" }, delayMs = 240) => {
      if (doneRef.current) return;
      doneRef.current = true;
      playPlaceOk(mutedRef.current);
      setTimeout(() => onStepComplete(outcome), delayMs);
    },
    [onStepComplete]
  );

  // Step 4 smooth hold-to-pull loop (left & right simultaneously!)
  useEffect(() => {
    if (stepIdx !== 3 || wetDrops < 2) return;
    let rafId = 0;
    const tick = () => {
      if (pullingRef.current && !doneRef.current && !disabledRef.current) {
        pullPctRef.current = Math.min(100, pullPctRef.current + 1.5);
        setPullPct(Math.round(pullPctRef.current));
        const bucket = Math.floor(pullPctRef.current / 18);
        if (bucket > lastTickStepRef.current) {
          lastTickStepRef.current = bucket;
          playWindTick(mutedRef.current, bucket);
        }
        if (pullPctRef.current >= 98) {
          pullingRef.current = false;
          setIsPulling(false);
          setPullPct(100);
          finishStep({ mistakes: 0, zone: "perfect" }, 260);
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stepIdx, wetDrops, finishStep]);

  // Spacebar support for Step 4 dual-side pull
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && stepIdxRef.current === 3 && wetDrops >= 2 && !doneRef.current) {
        e.preventDefault();
        pullingRef.current = true;
        setIsPulling(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        pullingRef.current = false;
        setIsPulling(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [wetDrops]);

  // Keep bottom cue pill synced
  useEffect(() => {
    if (!onHintChange) return;
    if (stepIdx === 0) {
      onHintChange(
        foldProgress > 0.2
          ? "Angkat terus sampai lipatan tengah terbentuk penuh!"
          : "Tarik titik tengah senar biru ke ATAS untuk melipat tanpa memotong!"
      );
    } else if (stepIdx === 1) {
      onHintChange(
        `Putar melingkar di sekitar lipatan untuk membuat jalinan silang (${twists}/${targetTurns})`
      );
    } else if (stepIdx === 2) {
      onHintChange(
        "Seret puncak loop biru TURUN menembus Celah Tengah!"
      );
    } else if (stepIdx === 3) {
      onHintChange(
        wetDrops < 2
          ? `Ketuk tetes air ke atas jalinan (${wetDrops}/2) sebelum menarik!`
          : "Tahan tombol untuk menarik ujung KIRI & KANAN secara bersamaan!"
      );
    } else {
      onHintChange(
        keptIntact
          ? "Mantap! Loop utuh siap dipasang kail sistem loop-to-loop!"
          : snippedSide
            ? "Krek! 1 sisi dipotong — siap jadi 1 helai cabang kail!"
            : "Gunting 1 sisi garis merah ATAU biarkan loop utuh!"
      );
    }
  }, [stepIdx, foldProgress, twists, targetTurns, wetDrops, keptIntact, snippedSide, onHintChange]);

  function triggerWetDrop() {
    if (doneRef.current || disabledRef.current || wetDrops >= 2) return;
    playWaterDrop(mutedRef.current);
    const burst: SplashDrop[] = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI + (i / 9) * Math.PI;
      const sp = 1.6 + Math.random() * 2.4;
      return {
        x: CX + (Math.random() - 0.5) * 32,
        y: LINE_Y - 12,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.2,
        life: 1,
        r: 2.5 + Math.random() * 2.5,
      };
    });
    splashRef.current = [...splashRef.current, ...burst];
    setSplashes([...splashRef.current]);
    setWetDrops((d) => Math.min(2, d + 1));
  }

  function handleSnipSide() {
    if (doneRef.current || snippedSide || keptIntact) return;
    playSnipCut(mutedRef.current);
    setSnippedSide(true);
    finishStep({ mistakes: 0, zone: "perfect" }, 460);
  }

  function handleKeepIntact() {
    if (doneRef.current || snippedSide || keptIntact) return;
    playPlaceOk(mutedRef.current);
    setKeptIntact(true);
    finishStep({ mistakes: 0, zone: "perfect" }, 380);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);

    if (stepIdx === 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      foldDraggingRef.current = true;
      const p = Math.max(0, Math.min(1, (LINE_Y - pt.y) / 96));
      setFoldProgress(p);
      if (p >= 0.88) {
        foldDraggingRef.current = false;
        setFoldProgress(1);
        finishStep({ mistakes: 0, zone: "perfect" });
      }
    } else if (stepIdx === 1) {
      e.currentTarget.setPointerCapture(e.pointerId);
      twistingRef.current = true;
      windStateRef.current = accumulateWindProgress(
        windStateRef.current,
        { x: CX, y: 158 },
        pt,
        targetTurns,
        20
      ).nextState;
    } else if (stepIdx === 2) {
      e.currentTarget.setPointerCapture(e.pointerId);
      tuckDraggingRef.current = true;
    } else if (stepIdx === 3 && wetDrops < 2) {
      triggerWetDrop();
    } else if (stepIdx === 4 && !snippedSide && !keptIntact) {
      e.currentTarget.setPointerCapture(e.pointerId);
      scissorDragRef.current = true;
      prevScissorRef.current = pt;
      setScissorPos(pt);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);

    if (stepIdx === 0 && foldDraggingRef.current) {
      const p = Math.max(0, Math.min(1, (LINE_Y - pt.y) / 98));
      setFoldProgress((prev) => Math.max(prev, p));
      if (p >= 0.86) {
        foldDraggingRef.current = false;
        setFoldProgress(1);
        finishStep({ mistakes: 0, zone: "perfect" });
      }
    } else if (stepIdx === 1 && twistingRef.current) {
      const res = accumulateWindProgress(
        windStateRef.current,
        { x: CX, y: 158 },
        pt,
        targetTurns,
        20
      );
      windStateRef.current = res.nextState;
      setTwistPct(Math.round(res.progressRatio * 100));
      if (res.turnedUp) {
        setTwists(res.turnsCompleted);
        playWindTick(mutedRef.current, res.turnsCompleted);
      }
      if (res.completed) {
        twistingRef.current = false;
        setTwists(targetTurns);
        setTwistPct(100);
        finishStep({ mistakes: 0, zone: "perfect" }, 260);
      }
    } else if (stepIdx === 2 && tuckDraggingRef.current) {
      const p = Math.max(0, Math.min(1, (pt.y - 84) / 118));
      setTuckProgress(p);
      if (p >= 0.86) {
        tuckDraggingRef.current = false;
        setTuckProgress(1);
        finishStep({ mistakes: 0, zone: "perfect" });
      }
    } else if (stepIdx === 4 && scissorDragRef.current) {
      const prev = prevScissorRef.current;
      prevScissorRef.current = pt;
      setScissorPos(pt);
      // Cut line on right side of vertical T-loop (x = 326, y = 104..160)
      if (
        checkSnipCut(prev, pt, {
          x: CX + 26,
          minY: 96,
          maxY: 162,
          toleranceX: 28,
        })
      ) {
        scissorDragRef.current = false;
        handleSnipSide();
      }
    }
  }

  function handlePointerUp() {
    foldDraggingRef.current = false;
    twistingRef.current = false;
    tuckDraggingRef.current = false;
    scissorDragRef.current = false;
  }

  // Computed geometry for smooth visual continuity Steps 1 → 5
  const tightenRatio = stepIdx === 3 ? pullPct / 100 : stepIdx >= 4 ? 1 : 0;
  const twistCount = stepIdx === 0 ? 0 : stepIdx === 1 ? twists : targetTurns;
  const spreadHalf = 74 - tightenRatio * 48; // twists compress inward toward center!
  const loopHeight =
    stepIdx === 0
      ? foldProgress * 108
      : stepIdx === 1
        ? 108
        : stepIdx === 2
          ? 108 - tuckProgress * 18
          : 90 + tightenRatio * 14;
  const branchHalfWidth = 52 - tightenRatio * 24;
  const lineColor = tightenRatio >= 0.9 ? "#0284c7" : "#0284c7";
  const twistColor =
    stepIdx >= 4 || tightenRatio >= 0.92
      ? "#16a34a"
      : wetDrops >= 2
        ? "#0ea5e9"
        : "#0369a1";

  // Build main continuous left & right segments
  const leftMainPath = `M ${LEFT_END_X} ${LINE_Y} L ${CX - spreadHalf - 16} ${LINE_Y}`;
  const rightMainPath = `M ${CX + spreadHalf + 16} ${LINE_Y} L ${RIGHT_END_X} ${LINE_Y}`;

  // Step 1 fold arc
  const foldLoopPath = `M ${CX - 90} ${LINE_Y} C ${CX - 54} ${LINE_Y - loopHeight * 0.25} ${CX - 52} ${LINE_Y - loopHeight} ${CX} ${LINE_Y - loopHeight} C ${CX + 52} ${LINE_Y - loopHeight} ${CX + 54} ${LINE_Y - loopHeight * 0.25} ${CX + 90} ${LINE_Y}`;

  // Twisted X-crossings on left & right of center gap (Steps 2–5)
  const pairsPerSide = Math.max(1, Math.min(5, Math.ceil(twistCount)));
  const twistXPositions = (side: -1 | 1) => {
    const arr: number[] = [];
    for (let i = 0; i < pairsPerSide; i += 1) {
      const t = pairsPerSide === 1 ? 0.5 : i / (pairsPerSide - 1);
      const gapOffset = 18 - tightenRatio * 10;
      arr.push(CX + side * (gapOffset + t * (spreadHalf - gapOffset)));
    }
    return arr;
  };

  // Top crest position during Step 3 tuck animation
  const crestY = stepIdx === 2 ? 96 + tuckProgress * 124 : LINE_Y - loopHeight;

  // Center T-branch loop path (when finalized in Step 4–5)
  const intactLoopPath = `M ${CX - 6} ${LINE_Y - 4} C ${CX - branchHalfWidth} ${LINE_Y - 42} ${CX - branchHalfWidth} ${LINE_Y - loopHeight} ${CX} ${LINE_Y - loopHeight} C ${CX + branchHalfWidth} ${LINE_Y - loopHeight} ${CX + branchHalfWidth} ${LINE_Y - 42} ${CX + 6} ${LINE_Y - 4}`;
  const snippedLoopPath = `M ${CX - 6} ${LINE_Y - 4} C ${CX - branchHalfWidth} ${LINE_Y - 42} ${CX - branchHalfWidth} ${LINE_Y - loopHeight} ${CX} ${LINE_Y - loopHeight} Q ${CX + 16} ${LINE_Y - loopHeight + 6} ${CX + 26} ${LINE_Y - loopHeight + 28}`;

  return (
    <div className="relative w-full h-full select-none">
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
        aria-label={currentStep?.title ?? "Dropper Loop"}
      >
        {/* Subtle horizontal axis guide showing main line stays uncut */}
        <line
          x1={LEFT_END_X}
          y1={LINE_Y}
          x2={RIGHT_END_X}
          y2={LINE_Y}
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="6 6"
          opacity="0.45"
        />

        {/* Step 1: Fold target ring */}
        {stepIdx === 0 && (
          <g className="pointer-events-none">
            <path
              d={`M ${CX - 64} ${LINE_Y} C ${CX - 54} 92 ${CX + 54} 92 ${CX + 64} ${LINE_Y}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="3"
              strokeDasharray="7 6"
              opacity="0.45"
            />
            <circle
              cx={CX}
              cy={LINE_Y - 108}
              r="24"
              fill="#0ea5e9"
              fillOpacity="0.16"
              stroke="#0284c7"
              strokeWidth="3"
              strokeDasharray="5 4"
            />
          </g>
        )}

        {/* Step 2: Center gap highlight & twist arrows */}
        {stepIdx === 1 && (
          <g className="pointer-events-none">
            <ellipse
              cx={CX}
              cy={LINE_Y}
              rx="18"
              ry="22"
              fill="#22c55e"
              fillOpacity="0.2"
              stroke="#16a34a"
              strokeWidth="3"
              strokeDasharray="5 4"
            />
            <path
              d={`M ${CX - 48} 122 Q ${CX} 94 ${CX + 48} 122`}
              fill="none"
              stroke="#d97706"
              strokeWidth="3"
              strokeDasharray="6 5"
            />
            <text x={CX} y="96" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">
              ↻ Putar Silang
            </text>
          </g>
        )}

        {/* Step 3: Glowing center gap portal */}
        {stepIdx === 2 && (
          <g className="pointer-events-none">
            <ellipse
              cx={CX}
              cy={LINE_Y}
              rx="22"
              ry="24"
              fill="#22c55e"
              fillOpacity="0.25"
              stroke="#16a34a"
              strokeWidth="3.5"
              strokeDasharray="6 4"
            />
          </g>
        )}

        {/* Step 5: Optional red cut line on right side of T-loop */}
        {stepIdx === 4 && !snippedSide && !keptIntact && (
          <g className="pointer-events-none">
            <rect
              x={CX + 12}
              y={96}
              width="28"
              height="66"
              rx="14"
              fill="#ef4444"
              opacity="0.16"
            />
            <line
              x1={CX + 26}
              y1={96}
              x2={CX + 26}
              y2={162}
              stroke="#dc2626"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
          </g>
        )}

        {/* Continuous Main Line (Left & Right uncut sides) */}
        {stepIdx === 0 ? (
          <g>
            <SmoothRopeSvg d={`M ${LEFT_END_X} ${LINE_Y} L ${CX - 90} ${LINE_Y}`} color={lineColor} width={8.5} />
            <SmoothRopeSvg d={`M ${CX + 90} ${LINE_Y} L ${RIGHT_END_X} ${LINE_Y}`} color={lineColor} width={8.5} />
            <SmoothRopeSvg d={foldLoopPath} color={lineColor} width={8.5} />
          </g>
        ) : (
          <g>
            <SmoothRopeSvg d={leftMainPath} color={lineColor} width={8.5} />
            <SmoothRopeSvg d={rightMainPath} color={lineColor} width={8.5} />
            {/* Loop branch (Back layer in Step 3 so it dives visually through the gap!) */}
            {stepIdx === 1 && (
              <SmoothRopeSvg
                d={`M ${CX - spreadHalf} ${LINE_Y} C ${CX - 54} 96 ${CX + 54} 96 ${CX + spreadHalf} ${LINE_Y}`}
                color="#0ea5e9"
                width={8}
              />
            )}
            {stepIdx === 2 && (
              <SmoothRopeSvg
                d={`M ${CX - 48} ${LINE_Y - 12} C ${CX - 46} ${crestY - 18} ${CX + 46} ${crestY - 18} ${CX + 48} ${LINE_Y - 12}`}
                color="#0ea5e9"
                width={8}
              />
            )}
            {stepIdx >= 3 && (
              <SmoothRopeSvg
                d={snippedSide ? snippedLoopPath : intactLoopPath}
                color={stepIdx >= 4 ? "#16a34a" : "#0ea5e9"}
                width={8.5}
              />
            )}
            {/* Braided X-twist crossings left & right of Center Gap */}
            {([-1, 1] as const).map((side) =>
              twistXPositions(side).map((tx, idx) => (
                <g key={`${side}-${idx}`}>
                  <line
                    x1={tx - 6}
                    y1={LINE_Y - 11}
                    x2={tx + 6}
                    y2={LINE_Y + 11}
                    stroke="#0c4a6e"
                    strokeWidth="9.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1={tx - 6}
                    y1={LINE_Y - 11}
                    x2={tx + 6}
                    y2={LINE_Y + 11}
                    stroke={twistColor}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1={tx + 6}
                    y1={LINE_Y - 11}
                    x2={tx - 6}
                    y2={LINE_Y + 11}
                    stroke="#bae6fd"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </g>
              ))
            )}
            {/* Tightened center collar badge on Step 4–5 */}
            {stepIdx >= 3 && tightenRatio > 0.7 && (
              <rect
                x={CX - 18}
                y={LINE_Y - 9}
                width="36"
                height="18"
                rx="9"
                fill={stepIdx >= 4 ? "#15803d" : "#0369a1"}
                stroke="#ffffff"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {/* Water splash particles */}
        {splashes.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="1.2"
            opacity={Math.max(0, s.life)}
          />
        ))}

        {/* Step 1 grab knob */}
        {stepIdx === 0 && (
          <g transform={`translate(${CX}, ${LINE_Y - loopHeight})`} className="pointer-events-none">
            <circle r="22" fill="#0ea5e9" opacity="0.24" className="animate-ripple" />
            <circle r="14" fill="#0284c7" stroke="#ffffff" strokeWidth="3.5" />
            <text y="5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">↑</text>
            <GhostHandCue x={24} y={24} />
          </g>
        )}

        {/* Step 3 crest grab knob */}
        {stepIdx === 2 && (
          <g transform={`translate(${CX}, ${crestY})`} className="pointer-events-none">
            <circle r="22" fill="#16a34a" opacity="0.24" className="animate-ripple" />
            <circle r="14" fill="#16a34a" stroke="#ffffff" strokeWidth="3.5" />
            <text y="5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">↓</text>
            <GhostHandCue x={24} y={24} />
          </g>
        )}

        {/* Step 4 water droplet */}
        {stepIdx === 3 && wetDrops < 2 && (
          <g className="cursor-pointer">
            <circle cx={CX} cy="118" r="32" fill="#0ea5e9" opacity="0.2" className="animate-ripple" />
            <path
              d={`M${CX} 86 C${CX - 20} 114 ${CX - 24} 130 ${CX - 24} 138 A24 24 0 0 0 ${CX + 24} 138 C${CX + 24} 130 ${CX + 20} 114 ${CX} 86 Z`}
              fill="#0ea5e9"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <text x={CX} y="142" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
              {wetDrops}/2
            </text>
            <GhostHandCue x={CX + 30} y={146} />
          </g>
        )}

        {/* Step 4 dual-side tension arrows */}
        {stepIdx === 3 && wetDrops >= 2 && (
          <g className="pointer-events-none">
            <text x={110 - pullPct * 0.25} y={LINE_Y - 18} textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="900">
              ← Tarik Kiri
            </text>
            <text x={490 + pullPct * 0.25} y={LINE_Y - 18} textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="900">
              Tarik Kanan →
            </text>
          </g>
        )}

        {/* Step 5 brass scissors */}
        {stepIdx === 4 && !snippedSide && !keptIntact && (
          <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`} className="pointer-events-none">
            <circle r="30" fill="#f59e0b" opacity="0.22" className="animate-ripple" />
            <g transform="rotate(-14)">
              <image
                href="/assets/sprite-scissors.png"
                x={-44}
                y={-38}
                width={86}
                height={86}
                style={{ filter: "drop-shadow(0 4px 6px rgba(69,26,3,0.3))" }}
              />
            </g>
          </g>
        )}

        {/* Clean callouts */}
        <CalloutPill x={108} y={248} text="Senar Utama (Utuh)" bg="#0284c7" border="#e0f2fe" />
        <CalloutPill x={492} y={248} text="Senar Utama (Utuh)" bg="#0284c7" border="#e0f2fe" />

        {stepIdx === 1 && (
          <g transform="translate(300, 268)">
            <rect x="-78" y="-22" width="156" height="44" rx="22" fill="#fffaf0" fillOpacity="0.95" stroke="#0284c7" strokeWidth="3" />
            <text x="0" y="-1" textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="900">
              {twists} / {targetTurns} putaran
            </text>
            <rect x="-52" y="7" width="104" height="7" rx="3.5" fill="#e2e8f0" />
            <rect x="-52" y="7" width={Math.max(0, (twistPct / 100) * 104)} height="7" rx="3.5" fill="#16a34a" />
          </g>
        )}
        {stepIdx === 2 && (
          <CalloutPill x={CX} y={248} text="Celah Tengah" bg="#15803d" border="#bbf7d0" />
        )}
        {stepIdx >= 4 && (
          <CalloutPill x={CX} y={64} text={snippedSide ? "1 Helai Cabang Siap!" : "Cabang T Tegak Lurus"} bg="#15803d" border="#bbf7d0" />
        )}
      </svg>

      {/* Friendly accessible bottom-corner action controls for Step 1–5 */}
      {stepIdx === 0 && (
        <button
          type="button"
          onClick={() => {
            playClick(muted);
            setFoldProgress(1);
            finishStep({ mistakes: 0, zone: "perfect" }, 340);
          }}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#0284c7] border-[#075985] text-white text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          Angkat &amp; Lipat Tengah ↑
        </button>
      )}
      {stepIdx === 1 && (
        <button
          type="button"
          onClick={() => {
            const next = Math.min(targetTurns, twists + 1);
            setTwists(next);
            setTwistPct(Math.round((next / targetTurns) * 100));
            playWindTick(muted, next);
            if (next >= targetTurns) {
              finishStep({ mistakes: 0, zone: "perfect" }, 280);
            }
          }}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#f59e0b] border-[#b45309] text-[#281a0f] text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          Putar Silang +1 ({twists}/{targetTurns})
        </button>
      )}
      {stepIdx === 2 && (
        <button
          type="button"
          onClick={() => {
            playClick(muted);
            setTuckProgress(1);
            finishStep({ mistakes: 0, zone: "perfect" }, 340);
          }}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          Selipkan Puncak ke Celah Tengah ↓
        </button>
      )}
      {stepIdx === 3 && wetDrops >= 2 && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
          <div className="w-[min(86vw,340px)] h-4 rounded-full bg-[#0f172a]/80 border-2 border-white overflow-hidden shadow-lg">
            <div
              className="h-full bg-gradient-to-r from-[#0ea5e9] via-[#22c55e] to-[#16a34a] transition-[width] duration-75"
              style={{ width: `${pullPct}%` }}
            />
          </div>
          <button
            type="button"
            onPointerDown={() => {
              pullingRef.current = true;
              setIsPulling(true);
            }}
            onPointerUp={() => {
              pullingRef.current = false;
              setIsPulling(false);
            }}
            onPointerLeave={() => {
              pullingRef.current = false;
              setIsPulling(false);
            }}
            className={`btn-game px-6 py-2.5 rounded-2xl text-white text-xs sm:text-sm font-black shadow-xl cursor-pointer ${
              isPulling
                ? "bg-[#15803d] border-[#14532d] scale-95"
                : "bg-[#16a34a] border-[#14532d]"
            }`}
          >
            {isPulling
              ? `Menarik Kiri & Kanan... ${pullPct}%`
              : "TAHAN: TARIK KIRI & KANAN (atau Spasi)"}
          </button>
        </div>
      )}
      {stepIdx === 4 && !snippedSide && !keptIntact && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleKeepIntact}
            className="btn-game px-4 py-2.5 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-xs font-black shadow-xl cursor-pointer"
          >
            Biarkan Loop Utuh (Loop-to-Loop)
          </button>
          <button
            type="button"
            onClick={handleSnipSide}
            className="btn-game inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#ef4444] border-[#991b1b] text-white text-xs font-black shadow-xl cursor-pointer"
          >
            <Scissors className="w-4 h-4" />
            Gunting 1 Sisi Cabang
          </button>
        </div>
      )}
    </div>
  );
}
