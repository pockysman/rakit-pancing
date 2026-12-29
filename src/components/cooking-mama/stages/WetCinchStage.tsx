"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { computeOscillatingTension, evaluateTensionZone } from "@/lib/gesture-engine";
import {
  applyRopeImpulse,
  buildHelixWrapSegments,
  buildSmoothRopePath,
  createRope,
  stepRopePhysics,
  stepSpring1D,
  type RopeNode,
  type SpringState,
} from "@/lib/rope-physics";
import { playPlaceError, playPlaceOk, playWaterDrop } from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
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

interface WetCinchStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
  onMistake: (msg: string) => void;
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

export function WetCinchStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
  onHintChange,
}: WetCinchStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedUntilRef = useRef<number>(0);
  const doneRef = useRef(false);
  const tensionRef = useRef(14);
  const wetRef = useRef(0);
  const lockedRef = useRef(false);
  const hookSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const splashRef = useRef<SplashDrop[]>([]);

  const leftRopeRef = useRef<RopeNode[]>(
    createRope({ x: 118, y: 170 }, { x: 215, y: 170 }, 10, true)
  );
  const rightRopeRef = useRef<RopeNode[]>(
    createRope({ x: 350, y: 170 }, { x: 548, y: 170 }, 14, true)
  );

  const [leftPath, setLeftPath] = useState(() => buildSmoothRopePath(leftRopeRef.current));
  const [rightPath, setRightPath] = useState(() => buildSmoothRopePath(rightRopeRef.current));
  const [helixBack, setHelixBack] = useState<string[]>([]);
  const [helixFront, setHelixFront] = useState<string[]>([]);
  const [splashes, setSplashes] = useState<SplashDrop[]>([]);
  const [hookAngle, setHookAngle] = useState(0);
  const [wetDrops, setWetDrops] = useState(0);
  const [tension, setTension] = useState(14);
  const [mistakes, setMistakes] = useState(0);
  const [warn, setWarn] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [dropPos, setDropPos] = useState<Point2D>({ x: 290, y: 86 });
  const [draggingDrop, setDraggingDrop] = useState(false);

  const tensionZone = evaluateTensionZone(tension);
  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  useEffect(() => {
    wetRef.current = wetDrops;
    lockedRef.current = locked;
    if (wetDrops < 2) {
      onHintChange?.(
        `Seret atau ketuk tetes air ke atas simpul (${wetDrops}/2) sebagai pelumas anti-panas!`
      );
    } else {
      onHintChange?.("");
    }
  }, [wetDrops, locked, onHintChange]);

  // Unified 60fps physics loop: Verlet strands + 3D helical tightening coils + splash particles + rocking hook!
  useEffect(() => {
    let rafId = 0;

    const tick = (ts: number) => {
      if (wetRef.current >= 2 && !lockedRef.current && !disabled && !doneRef.current) {
        if (ts >= pausedUntilRef.current) {
          if (startTimeRef.current === null) startTimeRef.current = ts;
          const nextT = computeOscillatingTension(ts - startTimeRef.current, 10, 98, 2600);
          tensionRef.current = nextT;
          setTension(nextT);
        }
      }

      const t = tensionRef.current;
      // Continuous 3D helical coil slides snugly toward Mata Kail and compresses tightly as tension rises!
      const coilStartX = 216 - t * 0.62;
      const coilSpacing = 27 - t * 0.14;
      const coilRadiusY = 25 - t * 0.11;
      const totalCoilSpan = coilSpacing * 5;
      const leftKnotEdge = coilStartX;
      const rightKnotEdge = coilStartX + totalCoilSpan;

      const sagGravity = Math.max(0.01, (1 - t / 96) * 0.3);
      const vibrate =
        t > 90 && wetRef.current >= 2 && !lockedRef.current ? Math.sin(ts * 0.09) * 1.5 : 0;

      const leftNodes = leftRopeRef.current;
      leftNodes[0].x = 118;
      leftNodes[0].y = 170;
      leftNodes[leftNodes.length - 1].x = leftKnotEdge;
      leftNodes[leftNodes.length - 1].y = 170 + vibrate;
      leftNodes[leftNodes.length - 1].pinned = true;

      const rightNodes = rightRopeRef.current;
      rightNodes[0].x = rightKnotEdge;
      rightNodes[0].y = 170 + vibrate;
      rightNodes[rightNodes.length - 1].x = 552;
      rightNodes[rightNodes.length - 1].y = 170;
      rightNodes[rightNodes.length - 1].pinned = true;

      const leftSeg = Math.max(7, ((leftKnotEdge - 118) / (leftNodes.length - 1)) * (1.04 - t * 0.0003));
      const rightSeg = Math.max(9, ((552 - rightKnotEdge) / (rightNodes.length - 1)) * (1.05 - t * 0.0004));

      stepRopePhysics(leftNodes, {
        segmentLength: leftSeg,
        gravity: sagGravity,
        damping: 0.92,
        bendingStiffness: 0.14 + t * 0.001,
        iterations: 10,
      });
      stepRopePhysics(rightNodes, {
        segmentLength: rightSeg,
        gravity: sagGravity,
        damping: 0.92,
        bendingStiffness: 0.14 + t * 0.001,
        iterations: 10,
      });

      const helix = buildHelixWrapSegments({
        startX: coilStartX,
        centerY: 170 + vibrate * 0.5,
        turnsProgress: 5,
        spacing: coilSpacing,
        radiusY: coilRadiusY,
        pitchX: 6.5 - t * 0.03,
      });

      // Step splash droplets
      if (splashRef.current.length > 0) {
        splashRef.current = splashRef.current
          .map((d) => ({
            ...d,
            x: d.x + d.vx,
            y: d.y + d.vy,
            vy: d.vy + 0.24,
            life: d.life - 0.028,
          }))
          .filter((d) => d.life > 0);
        setSplashes([...splashRef.current]);
      }

      // Hook recoil
      stepSpring1D(hookSpringRef.current, vibrate * 1.4, 0.18, 0.78);
      setHookAngle(hookSpringRef.current.value);

      setLeftPath(buildSmoothRopePath(leftNodes));
      setRightPath(buildSmoothRopePath(rightNodes));
      setHelixBack(helix.backPaths);
      setHelixFront(helix.frontPaths);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [disabled]);

  const clearSelection = () => {
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
  };

  function spawnSplashes(cx: number, cy: number) {
    const burst: SplashDrop[] = Array.from({ length: 10 }).map((_, i) => {
      const a = -Math.PI * 0.15 - (i / 9) * Math.PI * 0.7;
      const spd = 2.2 + (i % 3) * 1.25;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.5,
        life: 1,
        r: 3 + (i % 3) * 1.4,
      };
    });
    splashRef.current = [...splashRef.current, ...burst];
  }

  function handleWet() {
    clearSelection();
    if (disabled || wetRef.current >= 2) return;
    playWaterDrop(muted);
    const splashX = 216 - tensionRef.current * 0.62 + 62;
    spawnSplashes(splashX, 152);
    applyRopeImpulse(leftRopeRef.current, 170, 170, 90, 0, 5.5);
    applyRopeImpulse(rightRopeRef.current, 380, 170, 110, 0, 5.5);
    hookSpringRef.current.vel += 3.2;
    setWetDrops((p) => p + 1);
    setDropPos({ x: 290, y: 86 });
  }

  const handleLock = useCallback(() => {
    clearSelection();
    if (disabled || wetRef.current < 2 || doneRef.current || lockedRef.current) return;
    const t = tensionRef.current;
    const zone = evaluateTensionZone(t);

    if (zone === "perfect") {
      doneRef.current = true;
      lockedRef.current = true;
      setLocked(true);
      setWarn(null);
      hookSpringRef.current.vel -= 4;
      playPlaceOk(muted);
      onComplete({ mistakes, zone: "perfect" });
    } else if (zone === "good") {
      doneRef.current = true;
      lockedRef.current = true;
      setLocked(true);
      setWarn(null);
      playPlaceOk(muted);
      onComplete({ mistakes, zone: "good" });
    } else if (zone === "too-tight") {
      setMistakes((m) => m + 1);
      setWarn(`Kelewatan Zona Merah (${t}%)! Tunggu jarum balik ke Zona Hijau!`);
      pausedUntilRef.current = performance.now() + 750;
      applyRopeImpulse(rightRopeRef.current, 440, 170, 120, 0, 9);
      hookSpringRef.current.vel -= 5;
      playPlaceError(muted);
      onMistake("Tarikan terlalu kencang, senar bisa putus!");
    } else {
      setMistakes((m) => m + 1);
      setWarn(`Masih kendor (${t}%) — tunggu jarum naik ke Zona Hijau (72–88%)!`);
      pausedUntilRef.current = performance.now() + 750;
      playPlaceError(muted);
      onMistake("Simpul masih kendor, tunggu jarum naik ke Zona Hijau!");
    }
  }, [disabled, muted, mistakes, onComplete, onMistake]);

  useEffect(() => {
    if (wetDrops < 2 || locked || disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleLock();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [wetDrops, locked, disabled, handleLock]);

  function handleSvgPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    clearSelection();
    if (wetDrops >= 2) {
      handleLock();
      return;
    }
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    if (Math.hypot(pt.x - dropPos.x, pt.y - dropPos.y) <= 46) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDraggingDrop(true);
      setDropPos(pt);
    }
  }

  function handleSvgPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!draggingDrop || wetDrops >= 2) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    setDropPos(pt);
    if (Math.hypot(pt.x - 270, pt.y - 170) <= 56) {
      setDraggingDrop(false);
      handleWet();
    }
  }

  function handleSvgPointerUp() {
    if (!draggingDrop) return;
    setDraggingDrop(false);
    handleWet();
  }

  const coilColorFront =
    wetDrops < 2
      ? "#f59e0b"
      : tensionZone === "perfect"
        ? "#16a34a"
        : tensionZone === "too-tight"
          ? "#dc2626"
          : "#0284c7";
  const coilColorBack =
    wetDrops < 2
      ? "#b45309"
      : tensionZone === "perfect"
        ? "#15803d"
        : tensionZone === "too-tight"
          ? "#991b1b"
          : "#0369a1";

  const knotCenterX = 216 - tension * 0.62 + (27 - tension * 0.14) * 2.5;
  const pullShift = (tension - 10) * 0.14;

  return (
    <div className="relative w-full h-full select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block select-none touch-none cursor-pointer"
        style={{ touchAction: "none" }}
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerCancel={handleSvgPointerUp}
        role="application"
        aria-label={step.title}
      >
        {/* BACK helical coil arcs */}
        {helixBack.map((d, i) => (
          <SmoothRopeSvg key={`wb-${i}`} d={d} color={coilColorBack} width={8.5} />
        ))}

        {/* Live Verlet Main Line Strands */}
        <SmoothRopeSvg d={leftPath} color="#0284c7" width={7.5} />
        <SmoothRopeSvg d={rightPath} color="#0284c7" width={7.5} />

        {/* Rocking left anchor hardware */}
        <g transform={`rotate(${hookAngle.toFixed(2)} 100 170)`}>
          <AnchorHardwareArt context={ctx} anchorX={100} anchorY={170} />
        </g>

        {/* FRONT helical coil arcs */}
        {helixFront.map((d, i) => (
          <SmoothRopeSvg key={`wf-${i}`} d={d} color={coilColorFront} width={9} />
        ))}

        {/* Physics water splash droplets */}
        {splashes.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="1.2"
            opacity={Math.max(0, s.life)}
          />
        ))}

        {/* Draggable / Tappable droplet in Phase 1 */}
        {wetDrops < 2 && (
          <g className="cursor-grab active:cursor-grabbing">
            <circle cx={dropPos.x} cy={dropPos.y + 4} r="32" fill="#0ea5e9" opacity="0.2" className="animate-ripple" />
            <path
              d={`M${dropPos.x} ${dropPos.y - 28} C${dropPos.x - 20} ${dropPos.y} ${dropPos.x - 24} ${dropPos.y + 16} ${dropPos.x - 24} ${dropPos.y + 24} A24 24 0 0 0 ${dropPos.x + 24} ${dropPos.y + 24} C${dropPos.x + 24} ${dropPos.y + 16} ${dropPos.x + 20} ${dropPos.y} ${dropPos.x} ${dropPos.y - 28} Z`}
              fill="#0ea5e9"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <text x={dropPos.x} y={dropPos.y + 28} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
              {wetDrops}/2
            </text>
            {!draggingDrop && <GhostHandCue x={dropPos.x + 28} y={dropPos.y + 34} />}
          </g>
        )}

        {/* Dynamic pull arrows */}
        <CalloutPill x={84 - pullShift * 0.4} y={248} text={`← Tahan ${anchorLabel}`} bg="#1e293b" border="#cbd5e1" />
        <CalloutPill x={472 + pullShift * 0.6} y={214} text="Tarik Senar Utama →" bg="#0284c7" border="#e0f2fe" />
        {wetDrops < 2 ? (
          <CalloutPill x={432} y={84} text="Air = pelumas anti-panas!" bg="#0369a1" border="#bae6fd" />
        ) : (
          <CalloutPill
            x={knotCenterX}
            y={104}
            text={
              tensionZone === "perfect"
                ? "PAS! TEKAN KUNCI!"
                : tensionZone === "too-tight"
                  ? "AWAS PUTUS!"
                  : "Naik... Turun..."
            }
            bg={
              tensionZone === "perfect"
                ? "#15803d"
                : tensionZone === "too-tight"
                  ? "#dc2626"
                  : "#0369a1"
            }
            border="#ffffff"
          />
        )}
      </svg>

      {wetDrops >= 2 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(92vw,460px)] rounded-3xl border-2 border-[#e5d3b3] bg-[#fffaf0]/95 backdrop-blur-md p-3 shadow-2xl space-y-2">
          <div
            className={`relative h-7 rounded-full bg-[#e2e8f0] border-2 overflow-hidden transition ${
              tensionZone === "perfect"
                ? "border-[#16a34a] shadow-[0_0_12px_rgba(22,163,74,0.55)]"
                : tensionZone === "too-tight"
                  ? "border-[#dc2626]"
                  : "border-[#cbd5e1]"
            }`}
          >
            <div className="absolute top-0 bottom-0 left-[60%] w-[35%] bg-[#fde047]/70" />
            <div className="absolute top-0 bottom-0 left-[72%] w-[16%] bg-[#16a34a]" />
            <div className="absolute top-0 bottom-0 left-[95%] w-[5%] bg-[#ef4444]" />
            <div
              className="absolute top-0 bottom-0 w-3 bg-[#0f172a] border-2 border-white rounded-full shadow"
              style={{ left: `calc(${tension}% - 6px)` }}
            />
          </div>
          {warn && <p className="text-[11px] font-bold text-[#dc2626] text-center">{warn}</p>}
          <button
            type="button"
            disabled={disabled || locked}
            onClick={handleLock}
            className={`btn-game w-full py-2.5 px-4 rounded-2xl text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition ${
              tensionZone === "perfect"
                ? "bg-[#16a34a] border-[#14532d]"
                : tensionZone === "too-tight"
                  ? "bg-[#dc2626] border-[#991b1b]"
                  : "bg-[#0284c7] border-[#075985]"
            }`}
          >
            <Lock className="w-4 h-4" />
            {tensionZone === "perfect"
              ? `PAS! KUNCI SEKARANG (${tension}%)`
              : `TARIK & KUNCI (${tension}%) · Spasi`}
          </button>
        </div>
      )}
    </div>
  );
}
