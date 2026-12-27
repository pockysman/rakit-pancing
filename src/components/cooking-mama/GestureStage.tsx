"use client";

import { useRef, useState } from "react";
import { Droplets, Hand, Scissors, Sparkles } from "lucide-react";
import { PartIcon } from "@/components/svg/PartIcon";
import {
  accumulateWindProgress,
  advanceWaypoints,
  checkSnipCut,
  createInitialWindState,
  evaluateTensionZone,
} from "@/lib/gesture-engine";
import {
  playClick,
  playPlaceError,
  playPlaceOk,
  playSnipCut,
  playWaterDrop,
  playWindTick,
} from "@/lib/sound";
import type { CraftStep, Point2D, WindState } from "@/types/game";

interface GestureStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect"; assisted?: boolean }) => void;
  onMistake: (msg: string) => void;
}

const VIEW_W = 600;
const VIEW_H = 340;

const THREAD_WAYPOINTS: Point2D[] = [
  { x: 165, y: 170 },
  { x: 280, y: 168 },
  { x: 395, y: 168 },
  { x: 475, y: 145 },
];

const TUCK_WAYPOINTS: Point2D[] = [
  { x: 190, y: 205 },
  { x: 300, y: 112 },
  { x: 425, y: 195 },
];

const HOOK_BAIT_WAYPOINTS: Point2D[] = [
  { x: 185, y: 168 },
  { x: 295, y: 132 },
  { x: 410, y: 165 },
];

const WIND_CENTER: Point2D = { x: 300, y: 170 };
const SNIP_TARGET = { x: 350, minY: 110, maxY: 225, toleranceX: 20 };

function toSvgPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number
): Point2D {
  if (!svg) return { x: 0, y: 0 };
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
    y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
  };
}

export function GestureStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
}: GestureStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const doneRef = useRef(false);
  const lastPointRef = useRef<Point2D | null>(null);

  const [dragging, setDragging] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  // Waypoint-based steps (thread, tuck, hook-bait)
  const [wpIdx, setWpIdx] = useState(0);
  const [pointerPos, setPointerPos] = useState<Point2D>({ x: 110, y: 205 });

  // Wind state
  const [windState, setWindState] = useState<WindState>(() => createInitialWindState());
  const [turnsDone, setTurnsDone] = useState(0);

  // Wet-cinch state
  const [wetDrops, setWetDrops] = useState(0);
  const [tension, setTension] = useState(12);
  const [tensionWarn, setTensionWarn] = useState<string | null>(null);

  // Snip state
  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 245, y: 170 });
  const [snipped, setSnipped] = useState(false);

  // Attach variants
  const [stopperY, setStopperY] = useState(258);
  const [pinchCount, setPinchCount] = useState(0);

  const targetTurns = step.targetTurns ?? 5;
  const activeWaypoints =
    step.type === "tuck"
      ? TUCK_WAYPOINTS
      : step.type === "attach" && step.attachVariant === "hook-bait"
        ? HOOK_BAIT_WAYPOINTS
        : THREAD_WAYPOINTS;

  function finishOnce(zone?: "good" | "perfect", assisted = false) {
    if (doneRef.current || disabled) return;
    doneRef.current = true;
    onComplete({ mistakes, zone, assisted });
  }

  function registerMistake(msg: string) {
    playPlaceError(muted);
    setMistakes((prev) => prev + 1);
    onMistake(msg);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || doneRef.current) return;
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.getSelection()?.removeAllRanges();
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    lastPointRef.current = pt;
    setDragging(true);

    if (step.type === "thread" || step.type === "tuck" || (step.type === "attach" && step.attachVariant === "hook-bait")) {
      setPointerPos(pt);
      const res = advanceWaypoints(wpIdx, pt, activeWaypoints, 42);
      if (res.advanced) {
        playClick(muted);
        setWpIdx(res.nextIdx);
        if (res.completed) {
          playPlaceOk(muted);
          finishOnce("perfect");
        }
      }
    } else if (step.type === "wind") {
      const res = accumulateWindProgress(windState, WIND_CENTER, pt, targetTurns, 20);
      setWindState(res.nextState);
    } else if (step.type === "snip") {
      setScissorPos(pt);
    } else if (step.type === "attach" && step.attachVariant === "slide-depth") {
      const clampedY = Math.max(58, Math.min(282, pt.y));
      setStopperY(clampedY);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);
    const prev = lastPointRef.current;
    lastPointRef.current = pt;

    if (step.type === "thread" || step.type === "tuck" || (step.type === "attach" && step.attachVariant === "hook-bait")) {
      setPointerPos(pt);
      const res = advanceWaypoints(wpIdx, pt, activeWaypoints, 42);
      if (res.advanced) {
        playClick(muted);
        setWpIdx(res.nextIdx);
        if (res.completed) {
          playPlaceOk(muted);
          finishOnce("perfect");
        }
      }
    } else if (step.type === "wind") {
      setPointerPos(pt);
      const res = accumulateWindProgress(windState, WIND_CENTER, pt, targetTurns, 20);
      setWindState(res.nextState);
      if (res.turnedUp) {
        setTurnsDone(res.turnsCompleted);
        playWindTick(muted, res.turnsCompleted);
      }
      if (res.completed) {
        setTurnsDone(targetTurns);
        playPlaceOk(muted);
        finishOnce("perfect");
      }
    } else if (step.type === "snip") {
      setScissorPos(pt);
      if (checkSnipCut(prev, pt, SNIP_TARGET)) {
        setSnipped(true);
        playSnipCut(muted);
        setTimeout(() => finishOnce("perfect"), 260);
      }
    } else if (step.type === "attach" && step.attachVariant === "slide-depth") {
      const clampedY = Math.max(58, Math.min(282, pt.y));
      setStopperY(clampedY);
    }
  }

  function handlePointerUp() {
    if (!dragging) return;
    setDragging(false);
    lastPointRef.current = null;

    if (step.type === "attach" && step.attachVariant === "slide-depth" && !doneRef.current) {
      if (Math.abs(stopperY - 122) <= 28) {
        setStopperY(122);
        playPlaceOk(muted);
        finishOnce("perfect");
      } else {
        registerMistake("Belum pas di garis target — geser stopper tepat ke pita hijau!");
      }
    }
  }

  function handleWetTap() {
    if (disabled || doneRef.current || wetDrops >= 2) return;
    playWaterDrop(muted);
    setWetDrops((prev) => prev + 1);
  }

  function handleTensionRelease() {
    if (disabled || doneRef.current || wetDrops < 2) return;
    const zone = evaluateTensionZone(tension);
    if (zone === "perfect") {
      setTensionWarn(null);
      playPlaceOk(muted);
      finishOnce("perfect");
    } else if (zone === "good") {
      setTensionWarn(null);
      playPlaceOk(muted);
      finishOnce("good");
    } else if (zone === "too-tight") {
      setTension(25);
      setTensionWarn("Terlalu kencang! Jangan lewat ke zona merah — coba tarik ulang ke zona hijau.");
      registerMistake("Tarikan terlalu kencang, hati-hati senar bisa putus!");
    } else {
      setTensionWarn("Masih kendor — tarik lebih jauh sampai jarum masuk ke Zona Hijau!");
      registerMistake("Simpul masih kendor, tarik sedikit lagi sampai Zona Hijau!");
    }
  }

  function handlePinchTap() {
    if (disabled || doneRef.current) return;
    const next = pinchCount + 1;
    playSnipCut(muted);
    setPinchCount(next);
    if (next >= 3) {
      playPlaceOk(muted);
      setTimeout(() => finishOnce("perfect"), 200);
    }
  }

  const windRatio = Math.min(1, windState.accumulatedRad / (targetTurns * Math.PI * 2));
  const tensionZone = evaluateTensionZone(tension);
  const coilCount = Math.max(0, Math.min(targetTurns, turnsDone));

  return (
    <div className="space-y-3">
      {/* Main Interactive Cooking-Mama SVG Stage */}
      <div className="relative rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] overflow-hidden card-shadow select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-auto block select-none touch-none cursor-crosshair"
          style={{ touchAction: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label={step.title}
        >
          <defs>
            <pattern id="matGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="stageGlow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Workbench Mat Backdrop */}
          <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#matGrid)" />
          <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#stageGlow)" />

          {/* Corner badge */}
          <g transform="translate(14, 14)">
            <rect x="0" y="0" width="164" height="28" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
            <text x="14" y="18" fill="var(--primary)" fontSize="12" fontWeight="700">
              {step.type === "thread" && "Aksi: Masukkan Senar"}
              {step.type === "wind" && "Aksi: Putar Melingkar"}
              {step.type === "tuck" && "Aksi: Selipkan Simpul"}
              {step.type === "wet-cinch" && "Aksi: Basahi & Tarik"}
              {step.type === "snip" && "Aksi: Gunting Sisa"}
              {step.type === "attach" && step.attachVariant === "slide-depth" && "Aksi: Geser Stopper"}
              {step.type === "attach" && step.attachVariant === "pinch-split" && "Aksi: Jepit Tang"}
              {step.type === "attach" && step.attachVariant === "hook-bait" && "Aksi: Kaitkan Umpan"}
            </text>
          </g>

          {/* --- THREAD / TUCK / HOOK-BAIT --- */}
          {(step.type === "thread" ||
            step.type === "tuck" ||
            (step.type === "attach" && step.attachVariant === "hook-bait")) && (
            <g>
              {/* Component Close-up Art */}
              {step.type === "thread" && (
                <g transform="translate(275, 118)">
                  <circle cx="0" cy="50" r="34" fill="#cbd5e1" fillOpacity="0.22" stroke="#64748b" strokeWidth="10" />
                  <circle cx="0" cy="50" r="22" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeDasharray="6 4" />
                  <path d="M0 84 V142" stroke="#64748b" strokeWidth="10" strokeLinecap="round" />
                  <text x="0" y="-2" textAnchor="middle" fill="var(--fg-muted)" fontSize="12" fontWeight="600">
                    Lubang / Mata Alat
                  </text>
                </g>
              )}

              {step.type === "tuck" && (
                <g>
                  {/* Coiled knot body & glowing loop */}
                  <line x1="80" y1="165" x2="520" y2="165" stroke="#0284c7" strokeWidth="4" opacity="0.7" />
                  <path
                    d="M210 165 c10-28 20 28 30 0 c10-28 20 28 30 0 c10-28 20 28 30 0 c10-28 20 28 30 0"
                    stroke="#f59e0b"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <ellipse cx="300" cy="112" rx="46" ry="26" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="7 5" />
                  <text x="300" y="74" textAnchor="middle" fill="var(--fg-muted)" fontSize="12" fontWeight="700">
                    Celah &amp; Loop Pengunci
                  </text>
                </g>
              )}

              {step.type === "attach" && step.attachVariant === "hook-bait" && (
                <g>
                  <ellipse cx="295" cy="175" rx="135" ry="42" fill={step.componentId === "umpan-hidup" ? "#60a5fa" : "#84cc16"} opacity="0.35" stroke={step.componentId === "umpan-hidup" ? "#1d4ed8" : "#4d7c0f"} strokeWidth="4" />
                  <circle cx="400" cy="168" r="6" fill="#0f172a" />
                  <path d="M160 175 L120 145 L128 175 L120 205 Z" fill={step.componentId === "umpan-hidup" ? "#3b82f6" : "#65a30d"} opacity="0.6" />
                  <text x="295" y="248" textAnchor="middle" fill="var(--fg-muted)" fontSize="12" fontWeight="600">
                    {step.componentId === "umpan-hidup"
                      ? "Arahkan kail ringan lewat punggung ikan umpan"
                      : "Selipkan kail melengkung agar ujung weedless aman"}
                  </text>
                </g>
              )}

              {/* Dashed guide path */}
              <polyline
                points={activeWaypoints.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="#0284c7"
                strokeWidth="4"
                strokeDasharray="9 8"
                opacity="0.5"
              />

              {/* Live line trail */}
              <polyline
                points={[
                  ...activeWaypoints.slice(0, wpIdx).map((p) => `${p.x},${p.y}`),
                  `${pointerPos.x},${pointerPos.y}`,
                ].join(" ")}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Numbered waypoint rings */}
              {activeWaypoints.map((wp, idx) => {
                const done = idx < wpIdx;
                const current = idx === wpIdx;
                return (
                  <g key={idx}>
                    <circle
                      cx={wp.x}
                      cy={wp.y}
                      r={current ? 24 : 18}
                      fill={done ? "#16a34a" : current ? "#0284c7" : "var(--surface)"}
                      fillOpacity={done ? 0.9 : current ? 0.22 : 0.85}
                      stroke={done ? "#16a34a" : current ? "#0284c7" : "#94a3b8"}
                      strokeWidth={current ? 4 : 2.5}
                      className={current ? "animate-slot-hint" : ""}
                    />
                    <text
                      x={wp.x}
                      y={wp.y + 5}
                      textAnchor="middle"
                      fill={done ? "#ffffff" : current ? "#0284c7" : "var(--fg-muted)"}
                      fontSize="13"
                      fontWeight="800"
                    >
                      {done ? "✓" : idx + 1}
                    </text>
                  </g>
                );
              })}

              {/* Draggable tip handle */}
              <circle cx={pointerPos.x} cy={pointerPos.y} r="10" fill="#f59e0b" stroke="#ffffff" strokeWidth="3" />

              <text x="300" y="314" textAnchor="middle" fill="var(--fg-muted)" fontSize="13" fontWeight="600">
                Seret melewati titik bernomor 1 → {activeWaypoints.length} ({wpIdx}/{activeWaypoints.length})
              </text>
            </g>
          )}

          {/* --- WIND (CIRCULAR SPINNING) --- */}
          {step.type === "wind" && (
            <g>
              {/* Main line horizontal */}
              <line x1="65" y1="170" x2="535" y2="170" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
              <circle cx="92" cy="170" r="18" fill="none" stroke="#94a3b8" strokeWidth="7" />

              {/* Coils that build up per completed turn */}
              {Array.from({ length: coilCount }).map((_, idx) => {
                const cx = 200 + idx * 24;
                return (
                  <g key={idx} className="animate-stamp-pop">
                    <ellipse cx={cx} cy="170" rx="9" ry="26" fill="none" stroke="#f59e0b" strokeWidth="6" />
                  </g>
                );
              })}

              {/* Orbit guide ring */}
              <circle
                cx={WIND_CENTER.x}
                cy={WIND_CENTER.y}
                r="82"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeDasharray="10 8"
                opacity="0.45"
              />
              {/* Progress arc */}
              <circle
                cx={WIND_CENTER.x}
                cy={WIND_CENTER.y}
                r="82"
                fill="none"
                stroke="#16a34a"
                strokeWidth="6"
                strokeDasharray={`${windRatio * 515.2} 515.2`}
                strokeLinecap="round"
                transform={`rotate(-90 ${WIND_CENTER.x} ${WIND_CENTER.y})`}
              />

              {/* Orbital pointer knob */}
              <circle
                cx={
                  windState.lastAngle !== null
                    ? WIND_CENTER.x + Math.cos(windState.lastAngle) * 82
                    : WIND_CENTER.x
                }
                cy={
                  windState.lastAngle !== null
                    ? WIND_CENTER.y + Math.sin(windState.lastAngle) * 82
                    : WIND_CENTER.y - 82
                }
                r="14"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="3"
              />

              {/* Live Turn Counter */}
              <rect x="235" y="274" width="130" height="40" rx="20" fill="var(--surface)" stroke="var(--primary)" strokeWidth="2" />
              <text x="300" y="300" textAnchor="middle" fill="var(--fg)" fontSize="16" fontWeight="800">
                {turnsDone} / {targetTurns} lilitan
              </text>
              <text x="300" y="54" textAnchor="middle" fill="var(--fg-muted)" fontSize="13" fontWeight="700">
                Putar jari / mouse melingkari senar!
              </text>
            </g>
          )}

          {/* --- SNIP --- */}
          {step.type === "snip" && (
            <g>
              {/* Main line & tightened knot */}
              <line x1="70" y1="170" x2="290" y2="170" stroke="#0284c7" strokeWidth="5" />
              <rect x="275" y="152" width="44" height="36" rx="14" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
              <path d="M286 154 V186 M298 154 V186 M310 154 V186" stroke="#78350f" strokeWidth="2.5" opacity="0.65" />

              {/* Tag end being cut */}
              {!snipped ? (
                <line x1="319" y1="170" x2="495" y2="170" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
              ) : (
                <>
                  <line x1="319" y1="170" x2="348" y2="170" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
                  <g className="animate-snip-fall">
                    <line x1="355" y1="170" x2="495" y2="170" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </>
              )}

              {/* Pulsing vertical cut guide */}
              <line
                x1={SNIP_TARGET.x}
                y1={SNIP_TARGET.minY}
                x2={SNIP_TARGET.x}
                y2={SNIP_TARGET.maxY}
                stroke="#ef4444"
                strokeWidth="4"
                strokeDasharray="8 6"
              />
              <rect x="292" y="72" width="116" height="28" rx="14" fill="#fee2e2" stroke="#ef4444" strokeWidth="1.5" />
              <text x="350" y="91" textAnchor="middle" fill="#b91c1c" fontSize="12" fontWeight="700">
                Garis Potong ✂
              </text>

              {/* Draggable Scissor Marker */}
              <g transform={`translate(${scissorPos.x}, ${scissorPos.y})`}>
                <circle cx="0" cy="0" r="22" fill="var(--surface)" stroke="#ef4444" strokeWidth="3" />
                <text x="0" y="7" textAnchor="middle" fill="#ef4444" fontSize="22" fontWeight="700">
                  ✂
                </text>
              </g>

              <text x="300" y="310" textAnchor="middle" fill="var(--fg-muted)" fontSize="13" fontWeight="600">
                {snipped ? "Krek! Rapi sekali!" : "Geser gunting melintasi garis merah putus-putus"}
              </text>
            </g>
          )}

          {/* --- ATTACH: SLIDE DEPTH --- */}
          {step.type === "attach" && step.attachVariant === "slide-depth" && (
            <g>
              {/* Graduated depth line */}
              <line x1="300" y1="42" x2="300" y2="298" stroke="#0284c7" strokeWidth="4.5" />
              {[60, 122, 185, 248].map((y, i) => (
                <g key={y}>
                  <line x1="255" y1={y} x2="278" y2={y} stroke="#64748b" strokeWidth="2.5" />
                  <text x="246" y={y + 5} textAnchor="end" fill="var(--fg-muted)" fontSize="12" fontWeight="600">
                    {["0,5 m", step.depthLabel ?? "1,5 m", "2,0 m", "2,5 m"][i]}
                  </text>
                </g>
              ))}

              {/* Target depth zone */}
              <rect
                x="268"
                y="96"
                width="64"
                height="52"
                rx="12"
                fill="#16a34a"
                fillOpacity="0.18"
                stroke="#16a34a"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <text x="348" y="126" fill="#15803d" fontSize="13" fontWeight="800">
                ← Target {step.depthLabel ?? "1,5 m"}
              </text>

              {/* Draggable Stopper */}
              <g transform={`translate(300, ${stopperY})`}>
                <ellipse cx="0" cy="0" rx="28" ry="16" fill="#1e293b" stroke="#f59e0b" strokeWidth="4" />
                <ellipse cx="0" cy="0" rx="8" ry="4.5" fill="#e2e8f0" />
              </g>

              <text x="300" y="322" textAnchor="middle" fill="var(--fg-muted)" fontSize="13" fontWeight="600">
                Tarik stopper karet ke pita hijau lalu lepaskan
              </text>
            </g>
          )}

          {/* --- WET-CINCH VISUAL (Interactive buttons below SVG handle exact wet/pull) --- */}
          {step.type === "wet-cinch" && (
            <g>
              <line x1="70" y1="170" x2="530" y2="170" stroke="#0284c7" strokeWidth="5" />
              <g transform={`translate(300, 170) scale(${1.35 - tension * 0.0042}, ${1.15 - tension * 0.002})`}>
                <path
                  d="M-65 0 c10-26 18 26 26 0 c10-26 18 26 26 0 c10-26 18 26 26 0 c10-26 18 26 26 0 c10-26 18 26 26 0"
                  stroke={wetDrops >= 2 ? "#0ea5e9" : "#f59e0b"}
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
              {wetDrops >= 1 && (
                <g fill="#38bdf8" opacity="0.85">
                  <circle cx="265" cy="128" r="6" className="animate-ripple" />
                  <circle cx="332" cy="134" r="5" className="animate-ripple" />
                </g>
              )}
              <text x="300" y="96" textAnchor="middle" fill={wetDrops >= 2 ? "#0284c7" : "#d97706"} fontSize="14" fontWeight="800">
                {wetDrops < 2
                  ? `Langkah 1: Basahi simpul (${wetDrops}/2 tetes air)`
                  : `Langkah 2: Tarik ke Zona Hijau (72–88%) — ${tension}%`}
              </text>
              <text x="300" y="264" textAnchor="middle" fill="var(--fg-muted)" fontSize="13" fontWeight="600">
                {wetDrops < 2
                  ? "Klik tombol Tetes Air di bawah agar simpul licin & tidak panas!"
                  : "Geser pengatur tarik sampai bar hijau, lalu klik Kunci Simpul!"}
              </text>
            </g>
          )}

          {/* --- PINCH SPLIT-SHOT VISUAL --- */}
          {step.type === "attach" && step.attachVariant === "pinch-split" && (
            <g>
              <line x1="300" y1="45" x2="300" y2="295" stroke="#0284c7" strokeWidth="4.5" />
              {/* Split-shot gap closes as pinchCount increases */}
              <g transform="translate(300, 170)">
                <circle cx="0" cy="0" r="34" fill="#64748b" stroke="#e2e8f0" strokeWidth="4" />
                <polygon
                  points={`0,0 ${38 - pinchCount * 11},-20 ${38 - pinchCount * 11},20`}
                  fill="var(--bg)"
                />
              </g>
              {/* Plier jaws */}
              <rect
                x={198 + pinchCount * 16}
                y="148"
                width="42"
                height="44"
                rx="10"
                fill="#f59e0b"
                stroke="#78350f"
                strokeWidth="3"
              />
              <rect
                x={360 - pinchCount * 16}
                y="148"
                width="42"
                height="44"
                rx="10"
                fill="#f59e0b"
                stroke="#78350f"
                strokeWidth="3"
              />
              <text x="300" y="268" textAnchor="middle" fill="var(--fg-muted)" fontSize="14" fontWeight="700">
                Jepitan: {pinchCount} / 3
              </text>
            </g>
          )}
        </svg>

        {/* Bottom-right mini tackle reference */}
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-xl bg-[var(--surface)]/90 border border-[var(--border)] p-1.5 flex items-center gap-1.5">
          <PartIcon id={step.componentId} size={26} />
        </div>
      </div>

      {/* Specialized Interactive Controls Below Canvas */}
      {step.type === "wet-cinch" && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3 card-shadow">
          {wetDrops < 2 ? (
            <button
              type="button"
              disabled={disabled}
              onClick={handleWetTap}
              className="w-full py-3 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
            >
              <Droplets className="w-5 h-5" />
              Ketuk untuk Basahi Simpul ({wetDrops}/2)
            </button>
          ) : (
            <div className="space-y-3">
              {/* Visual tension bar with green sweet spot */}
              <div className="relative h-6 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] overflow-hidden">
                <div className="absolute top-0 bottom-0 left-[60%] w-[35%] bg-[#fde047]/45" />
                <div className="absolute top-0 bottom-0 left-[72%] w-[16%] bg-[#16a34a]/75" />
                <div className="absolute top-0 bottom-0 left-[95%] w-[5%] bg-[#ef4444]/85" />
                <div
                  className="absolute top-0 bottom-0 w-2 bg-[var(--fg)] rounded-full transition-all duration-75"
                  style={{ left: `calc(${tension}% - 4px)` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--fg-muted)] font-semibold">
                <span>Kendor</span>
                <span className="text-[var(--success)] font-bold">Zona Hijau (72–88%)</span>
                <span className="text-[var(--error)]">Putus!</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={tension}
                onChange={(e) => setTension(Number(e.target.value))}
                aria-label="Kekencangan tarik simpul"
                className="w-full accent-[var(--primary)] cursor-pointer h-3"
              />
              {tensionWarn && (
                <p className="text-xs font-semibold text-[var(--error)]">{tensionWarn}</p>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={handleTensionRelease}
                className={`w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer transition ${
                  tensionZone === "perfect"
                    ? "bg-[var(--success)] text-white"
                    : "bg-[var(--primary)] text-[var(--primary-fg)]"
                }`}
              >
                Kunci Simpul ({tension}%)
              </button>
            </div>
          )}
        </div>
      )}

      {step.type === "attach" && step.attachVariant === "pinch-split" && (
        <button
          type="button"
          disabled={disabled}
          onClick={handlePinchTap}
          className="w-full py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99]"
        >
          <Hand className="w-4 h-4" />
          Jepit Tang Split-Shot ({pinchCount}/3)
        </button>
      )}

      {/* Subtle Accessibility / Fallback Assist Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)] px-1">
        <span className="inline-flex items-center gap-1.5">
          {step.type === "snip" ? (
            <Scissors className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
          )}
          Mendukung mouse desktop &amp; geser jari di HP.
        </span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            playClick(muted);
            onComplete({ mistakes: mistakes + 2, zone: "good", assisted: true });
          }}
          className="underline underline-offset-2 hover:text-[var(--primary)] cursor-pointer disabled:opacity-40"
        >
          Lewati / Bantuan Langkah (nilai CUKUP)
        </button>
      </div>
    </div>
  );
}
