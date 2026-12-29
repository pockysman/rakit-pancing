"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import {
  accumulateWindProgress,
  checkSnipCut,
  computeOscillatingTension,
  createInitialWindState,
  evaluateTensionZone,
} from "@/lib/gesture-engine";
import {
  applyRopeImpulse,
  buildHelixWrapSegments,
  buildSmoothRopePath,
  createRope,
  findClosestRopeNode,
  findNearestNodeIndex,
  splitRopeAtIndex,
  stepRopePhysics,
  stepSpring1D,
  type CircleObstacle,
  type GuidePin,
  type RopeNode,
  type SpringState,
} from "@/lib/rope-physics";
import {
  playClick,
  playPlaceError,
  playPlaceOk,
  playSnipCut,
  playWaterDrop,
  playWindTick,
} from "@/lib/sound";
import type { CraftStep, Point2D, WindState } from "@/types/game";
import {
  AnchorHardwareBack,
  AnchorHardwareEyeFront,
  CalloutPill,
  GhostHandCue,
  SmoothRopeSvg,
  VIEW_H,
  VIEW_W,
  getAnchorLabel,
  toSvgPoint,
} from "./stages/shared";

interface ContinuousKnotStageProps {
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

// Persistent world coordinates — Hook/Lure/Leader NEVER teleports across Steps 1 → 5!
const ANCHOR: Point2D = { x: 152, y: 172 };
const MAIN_LINE_END: Point2D = { x: 556, y: 170 };
const COIL_START_X = 218;
const GAP1_PT: Point2D = { x: 185, y: 172 };
const LOOP2_PT: Point2D = { x: 282, y: 108 };
const THREAD_EXIT_TARGET: Point2D = { x: 428, y: 204 };
const CUT_X = 316;
const CUT_MIN_Y = 104;
const CUT_MAX_Y = 232;

function createRelaxedTail(
  start: Point2D,
  count: number,
  segLen: number,
  dir: "right-down" | "thread-start"
): RopeNode[] {
  const nodes: RopeNode[] = [];
  nodes.push({ x: start.x, y: start.y, oldX: start.x, oldY: start.y, pinned: true });
  for (let i = 1; i < count; i += 1) {
    const t = i / (count - 1);
    const angle =
      dir === "thread-start"
        ? 0.08 + Math.sin(t * Math.PI * 0.9) * 0.24
        : 0.22 + Math.sin(t * Math.PI * 0.7) * 0.14;
    const prev = nodes[i - 1];
    const nx = Math.max(44, Math.min(556, prev.x + Math.cos(angle) * segLen));
    const ny = Math.max(48, Math.min(266, prev.y + Math.sin(angle) * segLen));
    nodes.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: false });
  }
  return nodes;
}

export function ContinuousKnotStage({
  steps,
  stepIdx,
  muted,
  disabled = false,
  onStepComplete,
  onHintChange,
}: ContinuousKnotStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const currentStep = steps[stepIdx] ?? steps[0];
  const ctx = currentStep?.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);
  const windStep = steps.find((s) => s.type === "wind");
  const targetTurns = windStep?.targetTurns ?? 5;
  const baseSpacing = Math.min(25, 138 / Math.max(1, targetTurns));

  // Persistent mutable physics state refs across ALL 5 steps
  const stepIdxRef = useRef(stepIdx);
  const disabledRef = useRef(disabled);
  const mutedRef = useRef(muted);
  const stepDoneRef = useRef(false);
  const hookSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const stretchSpringRef = useRef<SpringState>({ value: 0, vel: 0 });
  const wobbleRef = useRef(0);

  // Blue main line (live flexing 20-node Verlet rope)
  const blueLineRef = useRef<RopeNode[]>(
    createRope({ x: 242, y: 158 }, MAIN_LINE_END, 20, true)
  );
  blueLineRef.current[blueLineRef.current.length - 1].pinned = true;

  // Persistent flowing orange Verlet tail (starts smoothly extending left/down from main line end in Step 1!)
  const threadStartAnchor: Point2D = { x: 266, y: 156 };
  const tailRef = useRef<RopeNode[]>(
    (() => {
      // Smooth clean arc pointing LEFT toward the Mata Kail (zero bunched curl!)
      const nodes: RopeNode[] = [];
      const count = 24;
      const seg = 11.4;
      nodes.push({
        x: threadStartAnchor.x,
        y: threadStartAnchor.y,
        oldX: threadStartAnchor.x,
        oldY: threadStartAnchor.y,
        pinned: true,
      });
      for (let i = 1; i < count; i += 1) {
        const t = i / (count - 1);
        const angle = Math.PI - 0.14 - t * 0.42;
        const prev = nodes[i - 1];
        const nx = Math.max(60, Math.min(540, prev.x + Math.cos(angle) * seg));
        const ny = Math.max(88, Math.min(260, prev.y + Math.sin(angle) * seg));
        nodes.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: false });
      }
      // Actually place tip nicely near (195, 224) — start only 8 nodes from left eye for easy reach?
      // Better: anchor from right side (266, 156) and curve down-left so the tip sits invitingly at (198, 128)!
      const clean: RopeNode[] = [];
      clean.push({ x: 356, y: 154, oldX: 356, oldY: 154, pinned: true });
      for (let i = 1; i < 24; i += 1) {
        const t = i / 23;
        const angle = Math.PI + 0.08 * Math.sin(t * Math.PI * 1.4);
        const prev = clean[i - 1];
        const nx = Math.max(198, prev.x + Math.cos(angle) * 6.8);
        const ny = prev.y + Math.sin(angle) * 6.8;
        clean.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: false });
      }
      return clean;
    })()
  );

  // Re-initialize tail on mount to exact smooth length (26 nodes, segLen=12.6 -> 315px reach from (356, 154) right through eye (152,172) and back to (372,224)!)
  const initOnceRef = useRef(false);
  if (!initOnceRef.current) {
    initOnceRef.current = true;
    // Start blue line ending at (240, 156) during Step 1; orange line starts smoothly at (240, 156) curving down toward Mata Kail!
    const nodes: RopeNode[] = [];
    const start = { x: 240, y: 156 };
    const seg = 12.6;
    const count = 26;
    // Lay the 26-node tail in a gentle clean horizontal curve resting slightly upward-right, tip clearly visible right above the hook eye!
    nodes.push({ x: start.x, y: start.y, oldX: start.x, oldY: start.y, pinned: true });
    for (let i = 1; i < count; i += 1) {
      const t = i / (count - 1);
      // Graceful arch extending leftward to eye level then drooping slightly along the cream mat
      const px = i < 8 ? start.x - i * seg * 0.92 : start.x - 7 * seg * 0.92 + (i - 7) * seg * 0.58;
      const py = i < 8 ? start.y - Math.sin(t * Math.PI) * 18 : start.y + (i - 7) * seg * 0.34;
      nodes.push({ x: Math.max(58, Math.min(540, px)), y: Math.max(70, Math.min(258, py)), oldX: Math.max(58, Math.min(540, px)), oldY: Math.max(70, Math.min(258, py)), pinned: false });
    }
    // Better even-spacing fallback: simple 18-node rope anchored at (290, 168) -> tip near (210, 118)
    tailRef.current = createRelaxedTail({ x: 292, y: 162 }, 22, 12.4, "thread-start");
    // Reverse curve so it points cleanly LEFT right at Mata Kail (152, 172)
    tailRef.current[0] = { x: 292, y: 162, oldX: 292, oldY: 162, pinned: true };
    for (let i = 1; i < tailRef.current.length; i += 1) {
      const t = i / (tailRef.current.length - 1);
      const nx = 292 - i * 4.4;
      const ny = 162 - Math.sin(t * Math.PI) * 32 + t * 28;
      tailRef.current[i] = { x: nx, y: ny, oldX: nx, oldY: ny, pinned: false };
    }
  }

  // Wait: ensure segment length matches step distance smoothly for Step 0!
  // We'll use a clean explicit initializer helper called on mount & step transitions:
  const threadPassedEyeRef = useRef(false);
  const tuckPassedGapRef = useRef(false);
  const windStateRef = useRef<WindState>(createInitialWindState());
  const turnsFloatRef = useRef(0);
  const turnsDoneRef = useRef(0);

  // Step 4 Wet-Cinch state
  const wetDropsRef = useRef(0);
  const cinchTensionRef = useRef(18);
  const cinchLockedRef = useRef(false);
  const cinchPausedUntilRef = useRef(0);
  const cinchStartTimeRef = useRef<number | null>(null);
  const cinchMistakesRef = useRef(0);
  const splashRef = useRef<SplashDrop[]>([]);

  // Step 5 Snip state
  const snippedRef = useRef(false);
  const cutPieceRef = useRef<RopeNode[] | null>(null);
  const scissorPosRef = useRef<Point2D>({ x: 392, y: 84 });
  const prevScissorRef = useRef<Point2D | null>(null);

  const grabRef = useRef<{ index: number; x: number; y: number } | null>(null);
  const draggingScissorRef = useRef(false);
  const draggingDropRef = useRef(false);
  const dropPosRef = useRef<Point2D>({ x: 266, y: 84 });
  const prevTipRef = useRef<Point2D>({ x: 200, y: 170 });
  const prevPointerYRef = useRef(170);

  // Rendered React state snapshot (updated smoothly from 60fps rAF)
  const [bluePath, setBluePath] = useState("");
  const [tailPath, setTailPath] = useState("");
  const [cutPath, setCutPath] = useState("");
  const [helixBack, setHelixBack] = useState<string[]>([]);
  const [helixFront, setHelixFront] = useState<string[]>([]);
  const [attachIsFront, setAttachIsFront] = useState(true);
  const [tipPos, setTipPos] = useState<Point2D>({ x: 205, y: 170 });
  const [hookAngle, setHookAngle] = useState(0);
  const [eyeEntryPath, setEyeEntryPath] = useState("");
  const [tuckedArcPath, setTuckedArcPath] = useState("");
  const [tuckBackPath, setTuckBackPath] = useState("");
  const [tuckFrontPath, setTuckFrontPath] = useState("");
  const [knotRightX, setKnotRightX] = useState(222);
  const [wrapCenterX, setWrapCenterX] = useState(COIL_START_X);

  const [threadPassedEye, setThreadPassedEye] = useState(false);
  const [tuckPassedGap, setTuckPassedGap] = useState(false);
  const [turnsDone, setTurnsDone] = useState(0);
  const [windPct, setWindPct] = useState(0);
  const [wetDrops, setWetDrops] = useState(0);
  const [cinchTension, setCinchTension] = useState(18);
  const [cinchLocked, setCinchLocked] = useState(false);
  const [cinchWarn, setCinchWarn] = useState<string | null>(null);
  const [splashes, setSplashes] = useState<SplashDrop[]>([]);
  const [dropPos, setDropPos] = useState<Point2D>({ x: 266, y: 84 });
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 392, y: 84 });
  const [snipped, setSnipped] = useState(false);
  const [grabbing, setGrabbing] = useState(false);

  // Sync fresh props into refs
  useEffect(() => {
    disabledRef.current = disabled;
    mutedRef.current = muted;
  }, [disabled, muted]);

  // Helper to configure seamless rope shape when mounting or advancing/skipping steps
  const setupStepState = useCallback(
    (idx: number) => {
      stepIdxRef.current = idx;
      stepDoneRef.current = false;
      grabRef.current = null;
      draggingScissorRef.current = false;
      draggingDropRef.current = false;
      setGrabbing(false);

      if (idx === 0) {
        // Step 1: Blue main line from right (556,170) to (256,162); smooth orange thread tail extends left right next to Mata Kail!
        threadPassedEyeRef.current = false;
        setThreadPassedEye(false);
        turnsFloatRef.current = 0;
        turnsDoneRef.current = 0;
        setTurnsDone(0);
        setWindPct(0);
        tuckPassedGapRef.current = false;
        setTuckPassedGap(false);
        wetDropsRef.current = 0;
        setWetDrops(0);
        cinchTensionRef.current = 18;
        setCinchTension(18);
        cinchLockedRef.current = false;
        setCinchLocked(false);
        snippedRef.current = false;
        setSnipped(false);
        cutPieceRef.current = null;
        setCutPath("");

        // Step 1: Blue main line from right (556,170) smoothly meeting orange tail at (292,168) — ZERO blunt overhang!
        blueLineRef.current = createRope({ x: 292, y: 168 }, MAIN_LINE_END, 18, true);
        blueLineRef.current[blueLineRef.current.length - 1].pinned = true;

        const sNodes: RopeNode[] = [];
        const segLen0 = 11.4;
        sNodes.push({ x: 292, y: 168, oldX: 292, oldY: 168, pinned: true });
        for (let i = 1; i < 24; i += 1) {
          const prev = sNodes[i - 1];
          const ang = i <= 6 ? -2.72 : i <= 14 ? 2.86 : 2.38;
          const nx = Math.max(158, Math.min(410, prev.x + Math.cos(ang) * segLen0));
          const ny = Math.max(92, Math.min(238, prev.y + Math.sin(ang) * segLen0));
          sNodes.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: false });
        }
        // Relax gently so segments start evenly spaced with zero initial snap
        stepRopePhysics(sNodes, {
          segmentLength: segLen0,
          gravity: 0,
          damping: 0.4,
          bendingStiffness: 0.25,
          iterations: 6,
          bounds: { minX: 162, maxX: 410, minY: 96, maxY: 238 },
        });
        for (const nd of sNodes) {
          nd.oldX = nd.x;
          nd.oldY = nd.y;
        }
        tailRef.current = sNodes;
      }

      if (idx === 1) {
        // Step 2 (Wind): Keep blue main line anchored right at the Mata Kail (152,170)!
        threadPassedEyeRef.current = true;
        setThreadPassedEye(true);
        blueLineRef.current = createRope({ x: ANCHOR.x + 10, y: ANCHOR.y - 2 }, MAIN_LINE_END, 20, true);
        blueLineRef.current[blueLineRef.current.length - 1].pinned = true;

        if (turnsFloatRef.current < 0.05) {
          windStateRef.current = createInitialWindState();
          turnsFloatRef.current = 0;
          turnsDoneRef.current = 0;
          setTurnsDone(0);
          setWindPct(0);
          // Smooth long orange tail emerging seamlessly from COIL_START_X (218, 152) curving up-right
          const nodes: RopeNode[] = [];
          const seg = 11.0;
          nodes.push({ x: COIL_START_X, y: 150, oldX: COIL_START_X, oldY: 150, pinned: true });
          for (let i = 1; i < 22; i += 1) {
            const ang = -0.35 + (i / 21) * 0.55;
            const prev = nodes[i - 1];
            nodes.push({
              x: prev.x + Math.cos(ang) * seg,
              y: prev.y + Math.sin(ang) * seg,
              oldX: prev.x + Math.cos(ang) * seg,
              oldY: prev.y + Math.sin(ang) * seg,
              pinned: false,
            });
          }
          tailRef.current = nodes;
        }
      }

      if (idx >= 2) {
        // Guarantee prior steps are visibly complete even if user clicked Skip!
        threadPassedEyeRef.current = true;
        setThreadPassedEye(true);
        turnsFloatRef.current = targetTurns;
        turnsDoneRef.current = targetTurns;
        setTurnsDone(targetTurns);
        setWindPct(100);
        if (blueLineRef.current[0].x > ANCHOR.x + 24) {
          blueLineRef.current = createRope({ x: ANCHOR.x + 10, y: ANCHOR.y - 2 }, MAIN_LINE_END, 20, true);
          blueLineRef.current[blueLineRef.current.length - 1].pinned = true;
        }
      }

      if (idx === 2) {
        // Step 3 (Tuck): Keep all wrapped 3D coils right where you made them; tail hangs from last coil ready to tuck!
        tuckPassedGapRef.current = false;
        setTuckPassedGap(false);
        const endCoilX = COIL_START_X + targetTurns * baseSpacing;
        const nodes: RopeNode[] = [];
        const seg = 12.6;
        nodes.push({ x: endCoilX, y: 172, oldX: endCoilX, oldY: 172, pinned: true });
        for (let i = 1; i < 24; i += 1) {
          const ang = i < 8 ? 0.55 : i < 16 ? 0.25 : -0.15;
          const prev = nodes[i - 1];
          const nx = Math.min(542, prev.x + Math.cos(ang) * seg);
          const ny = Math.min(254, prev.y + Math.sin(ang) * seg);
          nodes.push({ x: nx, y: ny, oldX: nx, oldY: ny, pinned: false });
        }
        tailRef.current = nodes;
      }

      if (idx >= 3) {
        tuckPassedGapRef.current = true;
        setTuckPassedGap(true);
      }

      if (idx === 3) {
        wetDropsRef.current = 0;
        setWetDrops(0);
        cinchTensionRef.current = 18;
        setCinchTension(18);
        cinchLockedRef.current = false;
        setCinchLocked(false);
        cinchStartTimeRef.current = null;
        cinchMistakesRef.current = 0;
        setCinchWarn(null);
        dropPosRef.current = { x: 266, y: 84 };
        setDropPos({ x: 266, y: 84 });
      }

      if (idx === 4) {
        // Step 5 (Snip): Freeze YOUR compressed 3D helical knot snugly at the Mata Kail!
        wetDropsRef.current = 2;
        setWetDrops(2);
        cinchLockedRef.current = true;
        setCinchLocked(true);
        if (cinchTensionRef.current < 60) {
          cinchTensionRef.current = 82;
          setCinchTension(82);
        }
        snippedRef.current = false;
        setSnipped(false);
        cutPieceRef.current = null;
        setCutPath("");
        scissorPosRef.current = { x: 392, y: 84 };
        setScissorPos({ x: 392, y: 84 });

        const t = cinchTensionRef.current;
        const cStart = COIL_START_X - (t / 100) * 48;
        const cSpace = baseSpacing - (t / 100) * (baseSpacing - 11.2);
        const knotEndX = cStart + targetTurns * cSpace;

        // Emerging exact orange tag end ready to slice cleanly across CUT_X (316)!
        tailRef.current = createRope({ x: knotEndX, y: 170 }, { x: 516, y: 172 }, 22, true);
      }
    },
    [baseSpacing, targetTurns]
  );

  // Run setup whenever stepIdx changes (natural advance OR Skip button)
  useEffect(() => {
    setupStepState(stepIdx);
  }, [stepIdx, setupStepState]);

  // Keep bottom cue pill updated cleanly
  useEffect(() => {
    if (!onHintChange) return;
    if (stepIdx === 0) {
      if (ctx === "lure-ring") {
        onHintChange(
          threadPassedEye
            ? "Bagus! Tarik ujung oranye keluar ke zona kanan 'Sisakan ±15 cm'!"
            : "Seret ujung oranye menembus Cincin Lure di kiri!"
        );
      } else if (ctx === "mid-line") {
        onHintChange(
          threadPassedEye
            ? "Sip! Tarik turun ke kanan membentuk lipatan tengah!"
            : "Angkat & lengkungkan senar melewati lipatan tengah!"
        );
      } else if (ctx === "pe-leader") {
        onHintChange(
          threadPassedEye
            ? "Bagus! Tarik ujung PE keluar ke kanan!"
            : "Seret ujung PE menembus tekukan U Leader (biru)!"
        );
      } else {
        onHintChange(
          threadPassedEye
            ? "Keren! Sekarang tarik keluar ke kanan ke zona 'Sisakan ±15 cm'!"
            : "Pegang ujung oranye — masukkan menembus lubang Mata Kail di kiri!"
        );
      }
    } else if (stepIdx === 1) {
      onHintChange(
        `Senar yang sama! Ayun naik-turun melingkari senar biru (${turnsDone}/${targetTurns} lilitan)`
      );
    } else if (stepIdx === 2) {
      onHintChange(
        tuckPassedGap
          ? "Sip! Sekarang lengkungkan ke atas menembus '2. Loop Besar Pengunci'!"
          : "Pegang ujung sisa oranye — selipkan ke '1. Celah Dekat Mata Kail'!"
      );
    } else if (stepIdx === 3) {
      onHintChange(
        wetDrops < 2
          ? `Seret / ketuk tetes air ke atas lilitan (${wetDrops}/2) sebagai pelumas!`
          : ""
      );
    } else if (stepIdx === 4) {
      onHintChange(
        snipped
          ? "Krek! Simpul 3D kamu rapi & aman (sisa 2–3 mm)!"
          : "Simpul sudah rapat di kail! Geser gunting ✂ di garis merah!"
      );
    }
  }, [stepIdx, ctx, threadPassedEye, turnsDone, targetTurns, tuckPassedGap, wetDrops, snipped, onHintChange]);

  const finishCurrentStep = useCallback(
    (outcome: { mistakes: number; zone?: "good" | "perfect" }, delayMs = 240) => {
      if (stepDoneRef.current) return;
      stepDoneRef.current = true;
      grabRef.current = null;
      draggingScissorRef.current = false;
      setGrabbing(false);
      playPlaceOk(mutedRef.current);
      setTimeout(() => onStepComplete(outcome), delayMs);
    },
    [onStepComplete]
  );

  // Lock tension in Step 4
  const handleLockTension = useCallback(() => {
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    if (disabledRef.current || stepIdxRef.current !== 3 || wetDropsRef.current < 2 || cinchLockedRef.current || stepDoneRef.current) {
      return;
    }
    const t = cinchTensionRef.current;
    const zone = evaluateTensionZone(t);
    if (zone === "perfect" || zone === "good") {
      cinchLockedRef.current = true;
      setCinchLocked(true);
      setCinchWarn(null);
      hookSpringRef.current.vel -= 4;
      finishCurrentStep({ mistakes: cinchMistakesRef.current, zone }, 280);
    } else if (zone === "too-tight") {
      cinchMistakesRef.current += 1;
      setCinchWarn(`Kelewatan Zona Merah (${t}%)! Tunggu jarum balik ke Zona Hijau!`);
      cinchPausedUntilRef.current = performance.now() + 750;
      applyRopeImpulse(blueLineRef.current, 380, 170, 110, 0, 8);
      hookSpringRef.current.vel -= 5;
      playPlaceError(mutedRef.current);
    } else {
      cinchMistakesRef.current += 1;
      setCinchWarn(`Masih kendor (${t}%) — tunggu jarum naik ke Zona Hijau (72–88%)!`);
      cinchPausedUntilRef.current = performance.now() + 750;
      playPlaceError(mutedRef.current);
    }
  }, [finishCurrentStep]);

  // Spacebar support in Step 4 Phase 2
  useEffect(() => {
    if (stepIdx !== 3 || wetDrops < 2 || cinchLocked || disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleLockTension();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepIdx, wetDrops, cinchLocked, disabled, handleLockTension]);

  function spawnSplashes(cx: number, cy: number) {
    const burst: SplashDrop[] = Array.from({ length: 11 }).map((_, i) => {
      const a = -Math.PI * 0.14 - (i / 10) * Math.PI * 0.72;
      const spd = 2.2 + (i % 3) * 1.25;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.5,
        life: 1,
        r: 3 + (i % 3) * 1.3,
      };
    });
    splashRef.current = [...splashRef.current, ...burst];
  }

  function triggerWetDrop() {
    if (disabledRef.current || stepIdxRef.current !== 3 || wetDropsRef.current >= 2) return;
    playWaterDrop(mutedRef.current);
    const t = cinchTensionRef.current;
    const cStart = COIL_START_X - (t / 100) * 48;
    spawnSplashes(cStart + 58, 152);
    applyRopeImpulse(blueLineRef.current, cStart + 70, 170, 110, 0, 5.5);
    hookSpringRef.current.vel += 3.2;
    wetDropsRef.current += 1;
    setWetDrops(wetDropsRef.current);
    dropPosRef.current = { x: 266, y: 84 };
    setDropPos({ x: 266, y: 84 });
  }

  function triggerCut() {
    if (snippedRef.current || disabledRef.current || stepIdxRef.current !== 4) return;
    snippedRef.current = true;
    setSnipped(true);
    stepDoneRef.current = true;
    draggingScissorRef.current = false;

    const nodes = tailRef.current;
    let bestIdx = Math.min(8, Math.floor(nodes.length * 0.35));
    let bestDist = Infinity;
    for (let i = 2; i < nodes.length - 3; i += 1) {
      const d = Math.abs(nodes[i].x - CUT_X);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const { left, right } = splitRopeAtIndex(nodes, bestIdx);
    tailRef.current = left;
    cutPieceRef.current = right;
    applyRopeImpulse(left, left[left.length - 1].x, left[left.length - 1].y, 60, -2.2, -3.4);

    playSnipCut(mutedRef.current);
    playPlaceOk(mutedRef.current);
    setTimeout(() => onStepComplete({ mistakes: 0, zone: "perfect" }), 720);
  }

  // Unified 60fps continuous physics loop across ALL 5 steps!
  useEffect(() => {
    let rafId = 0;

    const tick = (ts: number) => {
      const idx = stepIdxRef.current;
      wobbleRef.current += 0.14;

      // Step 4 oscillating tension gauge
      if (idx === 3 && wetDropsRef.current >= 2 && !cinchLockedRef.current && !disabledRef.current && !stepDoneRef.current) {
        if (ts >= cinchPausedUntilRef.current) {
          if (cinchStartTimeRef.current === null) cinchStartTimeRef.current = ts;
          const nextT = computeOscillatingTension(ts - cinchStartTimeRef.current, 10, 98, 2600);
          cinchTensionRef.current = nextT;
          setCinchTension(nextT);
        }
      }

      // Compute continuous coil geometry (slides snugly LEFT & compresses in Step 4, stays frozen in Step 5!)
      // For Loop Knot (lure-ring), keep an OPEN ±1 cm swimming loop between the nose ring and knot!
      const isLureLoop = ctx === "lure-ring";
      const cinchRatio = idx >= 3 ? cinchTensionRef.current / 100 : 0;
      const coilStartX = isLureLoop
        ? COIL_START_X + 36 - cinchRatio * 22
        : COIL_START_X - cinchRatio * 52;
      const coilSpacing = baseSpacing - cinchRatio * (baseSpacing - 11.2);
      const coilRadiusY = 22 - cinchRatio * 9.5;
      const knotEndX = coilStartX + targetTurns * coilSpacing;
      setKnotRightX(knotEndX);

      const vibrate =
        idx === 3 && wetDropsRef.current >= 2 && !cinchLockedRef.current && cinchTensionRef.current > 90
          ? Math.sin(ts * 0.09) * 1.4
          : 0;

      // 1) Flexing Blue Main Line
      const blueNodes = blueLineRef.current;
      const blueSeg =
        Math.hypot(MAIN_LINE_END.x - blueNodes[0].x, MAIN_LINE_END.y - blueNodes[0].y) /
        Math.max(1, blueNodes.length - 1);
      stepRopePhysics(blueNodes, {
        segmentLength: blueSeg,
        gravity: idx === 3 ? Math.max(0.01, (1 - cinchRatio) * 0.16) : 0.03,
        damping: 0.88,
        bendingStiffness: 0.24,
        iterations: 12,
        bounds: { minX: 112, maxX: 558, minY: 120, maxY: 222 },
      });

      const activeX =
        idx === 1 ? COIL_START_X + turnsFloatRef.current * baseSpacing : coilStartX + targetTurns * coilSpacing * 0.5;
      const bIdx = Math.max(
        1,
        Math.min(
          blueNodes.length - 2,
          Math.round(((activeX - blueNodes[0].x) / Math.max(1, MAIN_LINE_END.x - blueNodes[0].x)) * (blueNodes.length - 1))
        )
      );
      const localLineY = (blueNodes[bIdx]?.y ?? ANCHOR.y) + vibrate * 0.5;

      // 2) Continuous 3D Helical Coils (Steps 2, 3, 4, & 5!)
      const pullDist =
        idx === 1 && grabRef.current
          ? Math.hypot(grabRef.current.x - activeX, grabRef.current.y - ANCHOR.y)
          : 0;
      const targetStretch =
        idx === 1 && grabRef.current ? Math.min(10, Math.max(0, (pullDist - 52) * 0.09)) : 0;
      stepSpring1D(stretchSpringRef.current, targetStretch, 0.15, 0.78);

      const helix = buildHelixWrapSegments({
        startX: coilStartX,
        centerY: localLineY,
        turnsProgress: idx >= 1 ? turnsFloatRef.current : 0,
        spacing: coilSpacing,
        radiusY: coilRadiusY,
        stretchAmp: idx === 1 ? Math.max(0, stretchSpringRef.current.value) : 0,
        wobblePhase: wobbleRef.current,
        pitchX: 6.2 - cinchRatio * 2.5,
      });

      // Eye-entry strand ONLY renders starting Step 2 (NEVER shows a stiff duplicate arc during Step 1!)
      // For Loop Knot (lure-ring), render a full OPEN oval swimming loop instead of closing onto the nose ring!
      if (idx >= 1) {
        if (isLureLoop) {
          const midX = (ANCHOR.x + coilStartX) * 0.5;
          const ry = 22 - cinchRatio * 4;
          const entryD = `M ${coilStartX.toFixed(1)} ${(localLineY - 5).toFixed(1)} C ${midX.toFixed(1)} ${(localLineY - ry * 1.45).toFixed(1)} ${(ANCHOR.x - 10).toFixed(1)} ${(ANCHOR.y - ry * 0.7).toFixed(1)} ${ANCHOR.x.toFixed(1)} ${ANCHOR.y.toFixed(1)} C ${(ANCHOR.x - 10).toFixed(1)} ${(ANCHOR.y + ry * 0.7).toFixed(1)} ${midX.toFixed(1)} ${(localLineY + ry * 1.45).toFixed(1)} ${coilStartX.toFixed(1)} ${(localLineY + 5).toFixed(1)}`;
          setEyeEntryPath(entryD);
        } else {
          const entryD = `M ${ANCHOR.x} ${ANCHOR.y} Q ${(ANCHOR.x + coilStartX) * 0.5} ${ANCHOR.y - 26 + cinchRatio * 14} ${coilStartX} ${localLineY - coilRadiusY}`;
          setEyeEntryPath(entryD);
        }
      } else {
        setEyeEntryPath("");
      }

      // Tucked locking strand carried over seamlessly into Steps 4 & 5!
      if (idx >= 3) {
        const gapX = ANCHOR.x + (coilStartX - ANCHOR.x) * 0.5;
        const archY = localLineY - 58 + cinchRatio * 42;
        setTuckedArcPath(
          `M ${knotEndX.toFixed(1)} ${localLineY.toFixed(1)} Q ${(knotEndX + gapX) * 0.5} ${(localLineY + 34 - cinchRatio * 22).toFixed(1)} ${gapX.toFixed(1)} ${localLineY.toFixed(1)} Q ${gapX + 26} ${archY.toFixed(1)} ${knotEndX.toFixed(1)} ${localLineY.toFixed(1)}`
        );
      } else {
        setTuckedArcPath("");
      }

      // 3) Step-specific tail anchor, obstacles, & physics!
      const tailNodes = tailRef.current;
      const obstacles: CircleObstacle[] = [];
      const guidePins: GuidePin[] = [];

      if (idx === 0) {
        // Step 1: Smoothly pull blue/orange junction LEFT toward Mata Kail once threaded!
        if (threadPassedEyeRef.current) {
          const jTargetX = 176;
          const jTargetY = 169;
          blueNodes[0].x += (jTargetX - blueNodes[0].x) * 0.08;
          blueNodes[0].y += (jTargetY - blueNodes[0].y) * 0.08;
          blueNodes[0].oldX = blueNodes[0].x;
          blueNodes[0].oldY = blueNodes[0].y;
        }
        tailNodes[0].x = blueNodes[0].x;
        tailNodes[0].y = blueNodes[0].y;
        tailNodes[0].oldX = blueNodes[0].x;
        tailNodes[0].oldY = blueNodes[0].y;
        tailNodes[0].pinned = true;

        // Bump against Mata Kail steel rim
        if (ctx === "hook-eye" || ctx === "lure-ring") {
          obstacles.push(
            { x: ANCHOR.x, y: ANCHOR.y - 26, r: 8 },
            { x: ANCHOR.x, y: ANCHOR.y + 26, r: 8 }
          );
        }
        if (threadPassedEyeRef.current) {
          const pinIdx = findNearestNodeIndex(tailNodes, ANCHOR, 2, tailNodes.length - 3);
          if (pinIdx >= 0) {
            guidePins.push({ index: pinIdx, x: ANCHOR.x, y: ANCHOR.y, strength: 0.72 });
          }
        }
        stepRopePhysics(tailNodes, {
          segmentLength: 11.8,
          gravity: 0.09,
          damping: 0.88,
          bendingStiffness: 0.22,
          iterations: 16,
          grab: grabRef.current,
          obstacles,
          guidePins,
          bounds: { minX: 46, maxX: 556, minY: 44, maxY: 268 },
        });
      } else if (idx === 1) {
        // Step 2: Seamlessly pinned to growing 3D helix head!
        tailNodes[0].x = helix.attachPoint.x;
        tailNodes[0].y = helix.attachPoint.y;
        tailNodes[0].oldX = helix.attachPoint.x;
        tailNodes[0].oldY = helix.attachPoint.y;
        tailNodes[0].pinned = true;
        stepRopePhysics(tailNodes, {
          segmentLength: 11.0,
          gravity: grabRef.current ? 0.06 : 0.14,
          damping: 0.9,
          bendingStiffness: 0.2,
          iterations: 16,
          grab: grabRef.current,
          bounds: { minX: 44, maxX: 562, minY: 36, maxY: 274 },
        });
      } else if (idx === 2) {
        // Step 3: Real over/under weave physics through the coils, blue line & GAP1 → LOOP2!
        tailNodes[0].x = helix.attachPoint.x;
        tailNodes[0].y = helix.attachPoint.y;
        tailNodes[0].pinned = true;

        // Soft coil-body deflection so tail curves organically around/between the wrapped coils
        for (let ci = 0; ci < targetTurns; ci += 1) {
          const cx = coilStartX + ci * coilSpacing + coilSpacing * 0.5;
          if (Math.abs(cx - GAP1_PT.x) > 28) {
            obstacles.push({ x: cx, y: localLineY, r: 10 });
          }
        }
        if (tuckPassedGapRef.current) {
          const pinIdx = findNearestNodeIndex(tailNodes, GAP1_PT, 2, tailNodes.length - 3);
          if (pinIdx >= 0) {
            guidePins.push({ index: pinIdx, x: GAP1_PT.x, y: GAP1_PT.y, strength: 0.74 });
          }
        }
        stepRopePhysics(tailNodes, {
          segmentLength: 12.6,
          gravity: 0.09,
          damping: 0.88,
          bendingStiffness: 0.22,
          iterations: 16,
          grab: grabRef.current,
          obstacles,
          guidePins,
          bounds: { minX: 46, maxX: 556, minY: 38, maxY: 272 },
        });

        // Subtle live coil breathing & blue line flex when dragging near the gap!
        const tipNow = tailNodes[tailNodes.length - 1];
        if (grabRef.current && Math.hypot(tipNow.x - GAP1_PT.x, tipNow.y - GAP1_PT.y) < 75) {
          applyRopeImpulse(blueLineRef.current, GAP1_PT.x, localLineY, 68, 0, Math.sin(wobbleRef.current * 0.8) * 0.9);
          stepSpring1D(stretchSpringRef.current, 4.5, 0.14, 0.8);
        } else {
          stepSpring1D(stretchSpringRef.current, 0, 0.14, 0.8);
        }

        // Split Step 3 Verlet rope cleanly into BACK (weaving inside behind coils & blue line)
        // and FRONT (emerging OUT of the gap up through Loop Besar Pengunci)!
        if (tuckPassedGapRef.current) {
          const gIdx = Math.max(
            2,
            Math.min(
              tailNodes.length - 3,
              findNearestNodeIndex(tailNodes, GAP1_PT, 2, tailNodes.length - 3)
            )
          );
          setTuckBackPath(buildSmoothRopePath(tailNodes.slice(0, gIdx + 1)));
          setTuckFrontPath(buildSmoothRopePath(tailNodes.slice(gIdx)));
        } else {
          // While approaching the gap, tucking side dives behind the coils & blue line!
          const midIdx = Math.max(
            2,
            Math.min(tailNodes.length - 3, Math.floor(tailNodes.length * 0.55))
          );
          setTuckBackPath(buildSmoothRopePath(tailNodes.slice(0, midIdx + 1)));
          setTuckFrontPath(buildSmoothRopePath(tailNodes.slice(midIdx)));
        }
      } else if (idx === 3) {
        // Step 4: Emerging tag end visibly extends rightward as coils compress left!
        const tagEndX = Math.min(542, knotEndX + 125 + cinchRatio * 80);
        const tagPath = createRope(
          { x: knotEndX, y: localLineY },
          { x: tagEndX, y: localLineY + 12 - cinchRatio * 8 },
          14,
          true
        );
        tailRef.current = tagPath;
      } else if (idx === 4) {
        // Step 5: Exact emerging tag end pinned at tightened knot, gently supported across CUT_X until snipped!
        if (tailNodes.length > 0) {
          tailNodes[0].x = knotEndX;
          tailNodes[0].y = localLineY;
          tailNodes[0].pinned = true;
        }
        const supportPins: GuidePin[] =
          !snippedRef.current && tailNodes.length > 4
            ? [{ index: tailNodes.length - 1, x: 516, y: 172, strength: 0.26 }]
            : [];
        stepRopePhysics(tailNodes, {
          segmentLength: (516 - knotEndX) / 21,
          gravity: snippedRef.current ? 0.14 : 0.08,
          damping: 0.9,
          bendingStiffness: 0.22,
          iterations: 14,
          guidePins: supportPins,
          bounds: { minX: 30, maxX: 576, minY: 28, maxY: 288 },
        });
        if (cutPieceRef.current) {
          stepRopePhysics(cutPieceRef.current, {
            segmentLength: (516 - knotEndX) / 21,
            gravity: 0.58,
            damping: 0.985,
            bendingStiffness: 0.08,
            iterations: 8,
            bounds: { minX: -120, maxX: 720, minY: -40, maxY: 640 },
          });
          setCutPath(buildSmoothRopePath(cutPieceRef.current));
        }
      }

      // Hook spring physics (Loop Knot lure gently swims with natural wobble in Steps 4–5!)
      const swimWobble = ctx === "lure-ring" && idx >= 3 ? Math.sin(wobbleRef.current * 0.65) * 6.5 : 0;
      const hookTarget =
        (blueNodes[bIdx]?.y ?? ANCHOR.y) - ANCHOR.y;
      stepSpring1D(
        hookSpringRef.current,
        Math.max(-14, Math.min(14, hookTarget * 0.45 + vibrate * 1.4 + swimWobble)),
        0.15,
        0.8
      );

      // Water splash droplets
      if (splashRef.current.length > 0) {
        splashRef.current = splashRef.current
          .map((d) => ({ ...d, x: d.x + d.vx, y: d.y + d.vy, vy: d.vy + 0.24, life: d.life - 0.028 }))
          .filter((d) => d.life > 0);
        setSplashes([...splashRef.current]);
      }

      // Step 1 & Step 3 pass-through completion checks
      const tip = tailRef.current[tailRef.current.length - 1];
      if (!stepDoneRef.current && !disabledRef.current && tip) {
        if (idx === 0) {
          const hitEye = Math.hypot(tip.x - ANCHOR.x, tip.y - ANCHOR.y) <= 36;
          if (!threadPassedEyeRef.current && hitEye) {
            threadPassedEyeRef.current = true;
            setThreadPassedEye(true);
            hookSpringRef.current.vel += 3.6;
            playClick(mutedRef.current);
          } else if (
            threadPassedEyeRef.current &&
            Math.hypot(tip.x - THREAD_EXIT_TARGET.x, tip.y - THREAD_EXIT_TARGET.y) <= 50
          ) {
            finishCurrentStep({ mistakes: 0, zone: "perfect" }, 220);
          }
        } else if (idx === 2) {
          if (!tuckPassedGapRef.current && Math.hypot(tip.x - GAP1_PT.x, tip.y - GAP1_PT.y) <= 38) {
            tuckPassedGapRef.current = true;
            setTuckPassedGap(true);
            playClick(mutedRef.current);
          } else if (
            tuckPassedGapRef.current &&
            Math.hypot(tip.x - LOOP2_PT.x, tip.y - LOOP2_PT.y) <= 48
          ) {
            finishCurrentStep({ mistakes: 0, zone: "perfect" }, 220);
          }
        }
      }

      if (tip) {
        prevTipRef.current = { x: tip.x, y: tip.y };
        setTipPos({ x: tip.x, y: tip.y });
      }
      setBluePath(buildSmoothRopePath(blueNodes));
      setTailPath(buildSmoothRopePath(tailRef.current));
      setHelixBack(helix.backPaths);
      setHelixFront(helix.frontPaths);
      setAttachIsFront(helix.attachIsFront);
      setHookAngle(hookSpringRef.current.value);
      setWrapCenterX(activeX);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [baseSpacing, ctx, finishCurrentStep, targetTurns]);

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || stepDoneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") window.getSelection()?.removeAllRanges();
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const idx = stepIdxRef.current;

    if (idx === 3) {
      if (wetDropsRef.current >= 2) {
        handleLockTension();
        return;
      }
      if (Math.hypot(pt.x - dropPosRef.current.x, pt.y - dropPosRef.current.y) <= 48) {
        e.currentTarget.setPointerCapture(e.pointerId);
        draggingDropRef.current = true;
        dropPosRef.current = pt;
        setDropPos(pt);
      }
      return;
    }

    if (idx === 4) {
      e.currentTarget.setPointerCapture(e.pointerId);
      draggingScissorRef.current = true;
      prevScissorRef.current = pt;
      scissorPosRef.current = pt;
      setScissorPos(pt);
      setGrabbing(true);
      return;
    }

    const nodeIdx = findClosestRopeNode(tailRef.current, pt, 74);
    const grabIdx = nodeIdx >= 2 ? nodeIdx : tailRef.current.length - 1;
    e.currentTarget.setPointerCapture(e.pointerId);
    grabRef.current = { index: grabIdx, x: pt.x, y: pt.y };
    prevPointerYRef.current = pt.y;
    setGrabbing(true);

    if (idx === 1) {
      const center = { x: COIL_START_X + turnsFloatRef.current * baseSpacing, y: ANCHOR.y };
      windStateRef.current = accumulateWindProgress(
        windStateRef.current,
        center,
        pt,
        targetTurns,
        18
      ).nextState;
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || stepDoneRef.current) return;
    const rawPt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const pt = {
      x: Math.max(40, Math.min(562, rawPt.x)),
      y: Math.max(36, Math.min(282, rawPt.y)),
    };
    const idx = stepIdxRef.current;

    if (idx === 3 && draggingDropRef.current) {
      dropPosRef.current = pt;
      setDropPos(pt);
      if (Math.hypot(pt.x - 245, pt.y - 170) <= 62) {
        draggingDropRef.current = false;
        triggerWetDrop();
      }
      return;
    }

    if (idx === 4 && draggingScissorRef.current) {
      const prev = prevScissorRef.current;
      prevScissorRef.current = pt;
      scissorPosRef.current = pt;
      setScissorPos(pt);
      if (prev) {
        applyRopeImpulse(
          tailRef.current,
          pt.x,
          pt.y,
          44,
          Math.max(-4, Math.min(4, (pt.x - prev.x) * 0.25)),
          Math.max(-4, Math.min(4, (pt.y - prev.y) * 0.25))
        );
      }
      const nearNode = tailRef.current.some(
        (n) => Math.abs(n.x - CUT_X) <= 28 && Math.abs(pt.y - n.y) <= 58
      );
      if (
        nearNode &&
        checkSnipCut(prev, pt, { x: CUT_X, minY: CUT_MIN_Y, maxY: CUT_MAX_Y, toleranceX: 28 })
      ) {
        triggerCut();
      }
      return;
    }

    if (!grabRef.current) return;
    grabRef.current = { index: grabRef.current.index, x: pt.x, y: pt.y };

    if (idx === 1) {
      const activeX = COIL_START_X + turnsFloatRef.current * baseSpacing;
      const dy = pt.y - prevPointerYRef.current;
      prevPointerYRef.current = pt.y;
      if (Math.abs(pt.x - activeX) < 120) {
        applyRopeImpulse(blueLineRef.current, activeX, ANCHOR.y, 96, 0, Math.max(-2.2, Math.min(2.2, dy * 0.14)));
      }
      const res = accumulateWindProgress(
        windStateRef.current,
        { x: activeX, y: ANCHOR.y },
        pt,
        targetTurns,
        18
      );
      windStateRef.current = res.nextState;
      turnsFloatRef.current = res.progressRatio * targetTurns;
      setWindPct(Math.round(res.progressRatio * 100));
      if (res.turnedUp) {
        turnsDoneRef.current = res.turnsCompleted;
        setTurnsDone(res.turnsCompleted);
        playWindTick(mutedRef.current, res.turnsCompleted);
        applyRopeImpulse(blueLineRef.current, activeX, ANCHOR.y, 80, 0, -2.5);
        hookSpringRef.current.vel += 1.6;
      }
      if (res.completed) {
        turnsDoneRef.current = targetTurns;
        turnsFloatRef.current = targetTurns;
        setTurnsDone(targetTurns);
        setWindPct(100);
        finishCurrentStep({ mistakes: 0, zone: "perfect" }, 260);
      }
    }
  }

  function handlePointerUp() {
    if (draggingDropRef.current) {
      draggingDropRef.current = false;
      triggerWetDrop();
    }
    draggingScissorRef.current = false;
    grabRef.current = null;
    setGrabbing(false);
  }

  const tensionZone = evaluateTensionZone(cinchTension);
  const coilColorFront =
    stepIdx === 3 && wetDrops >= 2
      ? tensionZone === "perfect"
        ? "#16a34a"
        : tensionZone === "too-tight"
          ? "#dc2626"
          : "#0284c7"
      : stepIdx >= 4
        ? "#16a34a"
        : "#f59e0b";
  const coilColorBack =
    stepIdx === 3 && wetDrops >= 2
      ? tensionZone === "perfect"
        ? "#15803d"
        : tensionZone === "too-tight"
          ? "#991b1b"
          : "#0369a1"
      : stepIdx >= 4
        ? "#15803d"
        : "#b45309";

  const showOrangeKnob = stepIdx <= 2;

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
        aria-label={currentStep?.title ?? "Latih Simpul"}
      >
        {/* Subtle organic guide cues per active step */}
        {stepIdx === 0 && (
          <g className="pointer-events-none">
            {!threadPassedEye && (
              <circle cx={ANCHOR.x} cy={ANCHOR.y} r="32" fill="#0284c7" fillOpacity="0.14" className="animate-ripple" />
            )}
            <circle
              cx={THREAD_EXIT_TARGET.x}
              cy={THREAD_EXIT_TARGET.y}
              r="34"
              fill={threadPassedEye ? "#22c55e" : "#f59e0b"}
              fillOpacity={threadPassedEye ? "0.24" : "0.1"}
              stroke={threadPassedEye ? "#16a34a" : "#d97706"}
              strokeWidth={threadPassedEye ? "4" : "2.5"}
              strokeDasharray="7 5"
            />
          </g>
        )}

        {stepIdx === 1 && turnsDone < targetTurns && (
          <g transform={`translate(${wrapCenterX}, ${ANCHOR.y})`} className="pointer-events-none" opacity="0.72">
            <path d="M-28 -32 Q0 -58 28 -32" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
            <path d="M28 32 Q0 58 -28 32" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
            <text x="0" y="-62" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">↑ Atas</text>
            <text x="0" y="70" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="900">↓ Bawah</text>
          </g>
        )}

        {stepIdx === 2 && (
          <g className="pointer-events-none">
            <ellipse cx={GAP1_PT.x} cy={GAP1_PT.y} rx="24" ry="30" fill="#22c55e" fillOpacity={tuckPassedGap ? "0.26" : "0.16"} stroke="#16a34a" strokeWidth="3.5" strokeDasharray="6 5" />
            <ellipse cx={LOOP2_PT.x} cy={LOOP2_PT.y} rx="52" ry="26" fill="#22c55e" fillOpacity={tuckPassedGap ? "0.24" : "0.1"} stroke="#16a34a" strokeWidth={tuckPassedGap ? "4.5" : "3"} strokeDasharray="8 6" />
          </g>
        )}

        {stepIdx === 4 && (
          <g className="pointer-events-none">
            <rect x={CUT_X - 16} y={CUT_MIN_Y} width="32" height={CUT_MAX_Y - CUT_MIN_Y} rx="16" fill="#ef4444" opacity="0.16" />
            <line x1={CUT_X} y1={CUT_MIN_Y} x2={CUT_X} y2={CUT_MAX_Y} stroke="#dc2626" strokeWidth="4.5" strokeDasharray="9 7" />
            <path d={`M ${Math.max(200, knotRightX + 6)} 206 V 216 H ${CUT_X - 4} V 206`} fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* --- LAYER 1: BACK 3D helical coils --- */}
        {helixBack.map((d, i) => (
          <SmoothRopeSvg key={`cb-${i}`} d={d} color={coilColorBack} width={8} />
        ))}

        {/* --- LAYER 2: Persistent eye-entry strand & tucked locking loop --- */}
        {eyeEntryPath && (
          <SmoothRopeSvg d={eyeEntryPath} color={stepIdx >= 4 ? "#15803d" : "#f59e0b"} width={7} />
        )}
        {tuckedArcPath && (
          <SmoothRopeSvg d={tuckedArcPath} color={stepIdx >= 4 ? "#16a34a" : "#f59e0b"} width={6.5} />
        )}

        {/* --- LAYER 3: Persistent Tail IF behind blue main line (winding back OR Step 3 weaving into gap!) --- */}
        {stepIdx === 1 && !attachIsFront && (
          <SmoothRopeSvg d={tailPath} color="#d97706" width={8} />
        )}
        {stepIdx === 2 && tuckBackPath && (
          <SmoothRopeSvg d={tuckBackPath} color="#d97706" width={8} />
        )}

        {/* --- LAYER 4: LIVE FLEXING BLUE MAIN LINE --- */}
        <SmoothRopeSvg d={bluePath} color="#0284c7" width={7.5} />

        {/* --- LAYER 5: PERSISTENT HAND-PAINTED ANCHOR (Mata Kail / Lure) — NEVER TELEPORTS! --- */}
        <g transform={`rotate(${hookAngle.toFixed(2)} ${ANCHOR.x} ${ANCHOR.y})`}>
          <AnchorHardwareBack context={ctx} anchorX={ANCHOR.x} anchorY={ANCHOR.y} />
        </g>

        {/* --- LAYER 6: FRONT 3D helical coils --- */}
        {helixFront.map((d, i) => (
          <SmoothRopeSvg key={`cf-${i}`} d={d} color={coilColorFront} width={8.5} />
        ))}

        {/* --- LAYER 7: Persistent Orange Verlet Tail (continuous across ALL 5 steps!) --- */}
        {stepIdx === 2 ? (
          tuckFrontPath && <SmoothRopeSvg d={tuckFrontPath} color="#f59e0b" width={8} />
        ) : (
          (stepIdx !== 1 || attachIsFront) && (
            <SmoothRopeSvg d={tailPath} color="#f59e0b" width={8} />
          )
        )}
        {stepIdx === 2 && (
          /* Front top rim of Locking Loop rendered ON TOP of tucking rope for real pass-through depth! */
          <path
            d={`M ${LOOP2_PT.x - 52} ${LOOP2_PT.y} A 52 26 0 0 0 ${LOOP2_PT.x + 52} ${LOOP2_PT.y}`}
            fill="none"
            stroke="#15803d"
            strokeWidth={tuckPassedGap ? "4.5" : "3"}
            strokeLinecap="round"
            className="pointer-events-none"
          />
        )}
        {stepIdx === 4 && snipped && cutPath && (
          <SmoothRopeSvg d={cutPath} color="#f59e0b" width={8} />
        )}

        {/* --- LAYER 8: Clipped FRONT rim of Mata Kail / Nose Ring ON TOP of threaded rope! --- */}
        <g transform={`rotate(${hookAngle.toFixed(2)} ${ANCHOR.x} ${ANCHOR.y})`}>
          <AnchorHardwareEyeFront context={ctx} anchorX={ANCHOR.x} anchorY={ANCHOR.y} />
        </g>

        {/* Splash particles in Step 4 */}
        {splashes.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" opacity={Math.max(0, s.life)} />
        ))}

        {/* Bouncy water droplet in Step 4 Phase 1 */}
        {stepIdx === 3 && wetDrops < 2 && (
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
            <GhostHandCue x={dropPos.x + 28} y={dropPos.y + 34} />
          </g>
        )}

        {/* Hand-painted Vintage Brass Scissors in Step 5 */}
        {stepIdx === 4 && (
          <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`} className="pointer-events-none">
            {!grabbing && !snipped && (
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
            {!grabbing && !snipped && <GhostHandCue x={42} y={40} />}
          </g>
        )}

        {/* Orange grab knob for Steps 1–3 */}
        {showOrangeKnob && (
          <g transform={`translate(${tipPos.x}, ${tipPos.y})`} className="pointer-events-none">
            {!grabbing && <circle r="22" fill="#f59e0b" opacity="0.28" className="animate-ripple" />}
            <circle r="14" fill={grabbing ? "#ea580c" : "#f59e0b"} stroke="#ffffff" strokeWidth="3.5" />
            <circle cx="-4" cy="-4" r="3" fill="#fef3c7" opacity="0.9" />
          </g>
        )}
        {showOrangeKnob && !grabbing && <GhostHandCue x={tipPos.x + 22} y={tipPos.y + 26} />}

        {/* Clean Minimal Callout Labels */}
        <CalloutPill x={122} y={248} text={anchorLabel} bg="#1e293b" border="#cbd5e1" />
        <CalloutPill x={498} y={136} text="Senar Utama (Biru)" bg="#0284c7" border="#e0f2fe" />

        {stepIdx === 0 && (
          <CalloutPill
            x={THREAD_EXIT_TARGET.x}
            y={254}
            text={
              threadPassedEye
                ? "Tarik ke Sini!"
                : ctx === "lure-ring"
                  ? "Ruang Gelang ±1 cm"
                  : "Sisakan ±15 cm"
            }
            bg={threadPassedEye ? "#15803d" : "#d97706"}
            border="#fef3c7"
          />
        )}
        {ctx === "lure-ring" && stepIdx >= 3 && (
          <CalloutPill
            x={198}
            y={114}
            text="Gelang Bebas ±1 cm"
            bg="#0284c7"
            border="#bae6fd"
          />
        )}

        {stepIdx === 1 && (
          <g transform="translate(490, 248)">
            <rect x="-76" y="-22" width="152" height="44" rx="22" fill="#fffaf0" fillOpacity="0.95" stroke="#0284c7" strokeWidth="3" />
            <text x="0" y="-1" textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="900">
              {turnsDone} / {targetTurns} lilitan
            </text>
            <rect x="-52" y="7" width="104" height="7" rx="3.5" fill="#e2e8f0" />
            <rect x="-52" y="7" width={Math.max(0, (windPct / 100) * 104)} height="7" rx="3.5" fill="#16a34a" />
          </g>
        )}

        {stepIdx === 2 && (
          <g>
            <CalloutPill
              x={196}
              y={114}
              text={tuckPassedGap ? "✓ Celah Terlewati" : "1. Celah Dekat Kail"}
              bg="#15803d"
              border="#bbf7d0"
            />
            <CalloutPill
              x={318}
              y={64}
              text="2. Loop Besar Pengunci"
              bg={tuckPassedGap ? "#15803d" : "#1e293b"}
              border="#bbf7d0"
            />
          </g>
        )}

        {stepIdx === 3 && (
          <CalloutPill
            x={424}
            y={82}
            text={
              wetDrops < 2
                ? "Air = pelumas anti-panas!"
                : tensionZone === "perfect"
                  ? "PAS! KUNCI!"
                  : tensionZone === "too-tight"
                    ? "AWAS PUTUS!"
                    : "Naik... Turun..."
            }
            bg={
              wetDrops < 2
                ? "#0369a1"
                : tensionZone === "perfect"
                  ? "#15803d"
                  : tensionZone === "too-tight"
                    ? "#dc2626"
                    : "#0369a1"
            }
            border="#ffffff"
          />
        )}

        {stepIdx === 4 && (
          <g>
            <CalloutPill x={CUT_X} y={72} text="Garis Potong ✂" bg="#dc2626" border="#fecaca" />
            <CalloutPill x={274} y={238} text="Sisakan 2–3 mm" bg="#15803d" border="#bbf7d0" />
            <CalloutPill x={462} y={224} text="Sisa Ujung (Potong)" bg="#b45309" border="#fef3c7" />
          </g>
        )}
      </svg>

      {/* Floating Oscillating Tension Bar (only in Step 4 Phase 2) */}
      {stepIdx === 3 && wetDrops >= 2 && (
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
              style={{ left: `calc(${cinchTension}% - 6px)` }}
            />
          </div>
          {cinchWarn && <p className="text-[11px] font-bold text-[#dc2626] text-center">{cinchWarn}</p>}
          <button
            type="button"
            disabled={disabled || cinchLocked}
            onClick={handleLockTension}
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
              ? `PAS! KUNCI SEKARANG (${cinchTension}%)`
              : `TARIK & KUNCI (${cinchTension}%) · Spasi`}
          </button>
        </div>
      )}
    </div>
  );
}
