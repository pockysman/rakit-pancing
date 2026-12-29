"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Scissors } from "lucide-react";
import { checkSnipCut } from "@/lib/gesture-engine";
import {
  playClick,
  playPlaceOk,
  playSnipCut,
  playWaterDrop,
  playWindTick,
} from "@/lib/sound";
import type { CraftStep, Point2D } from "@/types/game";
import {
  CalloutPill,
  GhostHandCue,
  SmoothRopeSvg,
  VIEW_H,
  VIEW_W,
  toSvgPoint,
} from "./stages/shared";

interface FgKnotStageProps {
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

const LEADER_Y = 172;
const LEADER_START_X = 56;
const LEADER_END_X = 544;
const WEAVE_START_X = 162;

/**
 * Dedicated authentic FG Knot (Anyaman PE–Leader) stage:
 * - Thick STRAIGHT taut blue Shock Leader (NEVER bent in a U!).
 * - Thin vibrant orange PE braid criss-crossing above & below like a Chinese finger trap.
 * - Step 1: Cross PE diagonally over the straight blue leader.
 * - Step 2: Alternate weaving UP / DOWN 8× across the straight leader.
 * - Step 3: Lock the weave with 2× Half Hitches at the right edge.
 * - Step 4: Wet (2 drops) & hold-pull smoothly until sleek & dark-emerald.
 * - Step 5: Trim the excess tag cleanly at the red line (2 mm safe stub).
 */
export function FgKnotStage({
  steps,
  stepIdx,
  muted,
  disabled = false,
  onStepComplete,
  onHintChange,
}: FgKnotStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const currentStep = steps[stepIdx] ?? steps[0];
  const windStep = steps.find((s) => s.type === "wind");
  const targetWeaves = windStep?.targetTurns ?? 8;

  const stepIdxRef = useRef(stepIdx);
  const disabledRef = useRef(disabled);
  const mutedRef = useRef(muted);
  const doneRef = useRef(false);
  stepIdxRef.current = stepIdx;
  disabledRef.current = disabled;
  mutedRef.current = muted;

  const [crossed, setCrossed] = useState(false);
  const [weaves, setWeaves] = useState(0);
  const [hitches, setHitches] = useState(0);
  const [wetDrops, setWetDrops] = useState(0);
  const [pullPct, setPullPct] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const pullingRef = useRef(false);
  const pullPctRef = useRef(0);
  const lastBucketRef = useRef(0);

  const [scissorPos, setScissorPos] = useState<Point2D>({ x: 432, y: 86 });
  const prevScissorRef = useRef<Point2D | null>(null);
  const scissorDragRef = useRef(false);
  const [snipped, setSnipped] = useState(false);

  const [splashes, setSplashes] = useState<SplashDrop[]>([]);
  const splashRef = useRef<SplashDrop[]>([]);

  // Drag direction tracker for Step 2 alternating up/down weave
  const expectedSideRef = useRef<"up" | "down">("up");
  const [expectedSide, setExpectedSide] = useState<"up" | "down">("up");

  useEffect(() => {
    doneRef.current = false;
    pullingRef.current = false;
    scissorDragRef.current = false;
    setIsPulling(false);

    if (stepIdx === 0) {
      setCrossed(false);
    } else if (stepIdx === 1) {
      setCrossed(true);
      setWeaves(0);
      expectedSideRef.current = "up";
      setExpectedSide("up");
    } else if (stepIdx === 2) {
      setCrossed(true);
      setWeaves(targetWeaves);
      setHitches(0);
    } else if (stepIdx === 3) {
      setCrossed(true);
      setWeaves(targetWeaves);
      setHitches(2);
      setWetDrops(0);
      setPullPct(0);
      pullPctRef.current = 0;
      lastBucketRef.current = 0;
    } else if (stepIdx === 4) {
      setCrossed(true);
      setWeaves(targetWeaves);
      setHitches(2);
      setWetDrops(2);
      setPullPct(100);
      pullPctRef.current = 100;
      setScissorPos({ x: 432, y: 86 });
      setSnipped(false);
    }
  }, [stepIdx, targetWeaves]);

  // Splash animation loop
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

  // Step 4 smooth pull-to-bite loop
  useEffect(() => {
    if (stepIdx !== 3 || wetDrops < 2) return;
    let rafId = 0;
    const tick = () => {
      if (pullingRef.current && !doneRef.current && !disabledRef.current) {
        pullPctRef.current = Math.min(100, pullPctRef.current + 1.5);
        setPullPct(Math.round(pullPctRef.current));
        const bucket = Math.floor(pullPctRef.current / 16);
        if (bucket > lastBucketRef.current) {
          lastBucketRef.current = bucket;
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

  // Spacebar support for Step 4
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

  useEffect(() => {
    if (!onHintChange) return;
    if (stepIdx === 0) {
      onHintChange("Silangkan ujung PE oranye melewati Shock Leader biru yang tetap LURUS!");
    } else if (stepIdx === 1) {
      onHintChange(
        `Anyam ${expectedSide === "up" ? "↑ ATAS" : "↓ BAWAH"} bergantian (${weaves}/${targetWeaves} anyaman)`
      );
    } else if (stepIdx === 2) {
      onHintChange(`Kunci ujung anyaman di cincin Half Hitch (${hitches}/2)!`);
    } else if (stepIdx === 3) {
      onHintChange(
        wetDrops < 2
          ? `Basahi anyaman dulu (${wetDrops}/2) sebagai pelumas PE–Leader!`
          : "Tahan tombol untuk menarik PE & Leader sampai menggigit ramping!"
      );
    } else {
      onHintChange(
        snipped
          ? "Krek! Sambungan FG Knot ramping & mulus melewati ring joran!"
          : "Geser gunting di garis merah untuk menyisakan ±2 mm!"
      );
    }
  }, [stepIdx, expectedSide, weaves, targetWeaves, hitches, wetDrops, snipped, onHintChange]);

  const advanceWeave = useCallback(() => {
    if (doneRef.current || stepIdxRef.current !== 1) return;
    setWeaves((prev) => {
      const next = Math.min(targetWeaves, prev + 1);
      playWindTick(mutedRef.current, next);
      expectedSideRef.current = expectedSideRef.current === "up" ? "down" : "up";
      setExpectedSide(expectedSideRef.current);
      if (next >= targetWeaves) {
        finishStep({ mistakes: 0, zone: "perfect" }, 260);
      }
      return next;
    });
  }, [targetWeaves, finishStep]);

  function triggerWetDrop() {
    if (doneRef.current || wetDrops >= 2) return;
    playWaterDrop(mutedRef.current);
    const burst: SplashDrop[] = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI + (i / 9) * Math.PI;
      const sp = 1.6 + Math.random() * 2.4;
      return {
        x: 268 + (Math.random() - 0.5) * 44,
        y: LEADER_Y - 12,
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

  function triggerCut() {
    if (doneRef.current || snipped) return;
    playSnipCut(mutedRef.current);
    setSnipped(true);
    finishStep({ mistakes: 0, zone: "perfect" }, 460);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);

    if (stepIdx === 0) {
      if (!crossed) {
        playClick(mutedRef.current);
        setCrossed(true);
        finishStep({ mistakes: 0, zone: "perfect" }, 320);
      }
    } else if (stepIdx === 1) {
      if (expectedSideRef.current === "up" && pt.y < LEADER_Y - 10) {
        advanceWeave();
      } else if (expectedSideRef.current === "down" && pt.y > LEADER_Y + 10) {
        advanceWeave();
      }
    } else if (stepIdx === 2) {
      if (hitches < 2) {
        const next = hitches + 1;
        playClick(mutedRef.current);
        setHitches(next);
        if (next >= 2) {
          finishStep({ mistakes: 0, zone: "perfect" }, 300);
        }
      }
    } else if (stepIdx === 3 && wetDrops < 2) {
      triggerWetDrop();
    } else if (stepIdx === 4 && !snipped) {
      e.currentTarget.setPointerCapture(e.pointerId);
      scissorDragRef.current = true;
      prevScissorRef.current = pt;
      setScissorPos(pt);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (disabledRef.current || doneRef.current) return;
    const pt = toSvgPoint(svgRef.current, e.clientX, e.clientY);

    if (stepIdx === 1) {
      if (expectedSideRef.current === "up" && pt.y < LEADER_Y - 34) {
        advanceWeave();
      } else if (expectedSideRef.current === "down" && pt.y > LEADER_Y + 34) {
        advanceWeave();
      }
    } else if (stepIdx === 4 && scissorDragRef.current) {
      const prev = prevScissorRef.current;
      prevScissorRef.current = pt;
      setScissorPos(pt);
      if (checkSnipCut(prev, pt, { x: 404, minY: 112, maxY: 228, toleranceX: 28 })) {
        scissorDragRef.current = false;
        triggerCut();
      }
    }
  }

  function handlePointerUp() {
    scissorDragRef.current = false;
  }

  const tightenRatio = stepIdx === 3 ? pullPct / 100 : stepIdx >= 4 ? 1 : 0;
  const weaveCount = stepIdx === 0 ? 0 : stepIdx === 1 ? weaves : targetWeaves;
  const weaveStep = 24 - tightenRatio * 7.5;
  const weaveAmp = 18 - tightenRatio * 8.5;
  const weaveEndX = WEAVE_START_X + Math.max(0, weaveCount) * weaveStep;
  const weaveColor =
    stepIdx >= 4 || tightenRatio >= 0.88
      ? "#15803d"
      : wetDrops >= 2
        ? "#0ea5e9"
        : "#f59e0b";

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
        aria-label={currentStep?.title ?? "FG Knot"}
      >
        {/* Step 2 alternating up/down target zones */}
        {stepIdx === 1 && (
          <g className="pointer-events-none">
            <rect
              x={WEAVE_START_X - 10}
              y={88}
              width="224"
              height="52"
              rx="20"
              fill={expectedSide === "up" ? "#f59e0b" : "#94a3b8"}
              fillOpacity={expectedSide === "up" ? "0.2" : "0.06"}
              stroke={expectedSide === "up" ? "#d97706" : "#94a3b8"}
              strokeWidth={expectedSide === "up" ? "3" : "1.5"}
              strokeDasharray="6 5"
            />
            <text x={WEAVE_START_X + 102} y="118" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="900">
              ↑ Anyam Atas
            </text>
            <rect
              x={WEAVE_START_X - 10}
              y={204}
              width="224"
              height="52"
              rx="20"
              fill={expectedSide === "down" ? "#f59e0b" : "#94a3b8"}
              fillOpacity={expectedSide === "down" ? "0.2" : "0.06"}
              stroke={expectedSide === "down" ? "#d97706" : "#94a3b8"}
              strokeWidth={expectedSide === "down" ? "3" : "1.5"}
              strokeDasharray="6 5"
            />
            <text x={WEAVE_START_X + 102} y="234" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="900">
              ↓ Anyam Bawah
            </text>
          </g>
        )}

        {/* Step 3 Half Hitch target rings */}
        {stepIdx === 2 && (
          <g className="pointer-events-none">
            {[0, 1].map((idx) => {
              const hx = weaveEndX + 20 + idx * 32;
              const done = hitches > idx;
              return (
                <circle
                  key={idx}
                  cx={hx}
                  cy={LEADER_Y}
                  r="18"
                  fill={done ? "#22c55e" : "#f59e0b"}
                  fillOpacity={done ? "0.3" : "0.14"}
                  stroke={done ? "#16a34a" : "#d97706"}
                  strokeWidth="3"
                  strokeDasharray={done ? undefined : "5 4"}
                />
              );
            })}
          </g>
        )}

        {/* Step 5 Red cut line */}
        {stepIdx === 4 && !snipped && (
          <g className="pointer-events-none">
            <rect x={390} y={114} width="28" height="112" rx="14" fill="#ef4444" opacity="0.16" />
            <line x1={404} y1={114} x2={404} y2={226} stroke="#dc2626" strokeWidth="4.5" strokeDasharray="9 7" />
          </g>
        )}

        {/* BACK layer of Chinese Finger Trap weave */}
        {Array.from({ length: weaveCount }, (_, i) => {
          const x = WEAVE_START_X + i * weaveStep;
          const up = i % 2 === 0;
          return (
            <path
              key={`wb-${i}`}
              d={`M ${x} ${up ? LEADER_Y - weaveAmp : LEADER_Y + weaveAmp} Q ${x + weaveStep * 0.5} ${up ? LEADER_Y + weaveAmp * 0.7 : LEADER_Y - weaveAmp * 0.7} ${x + weaveStep} ${up ? LEADER_Y + weaveAmp : LEADER_Y - weaveAmp}`}
              fill="none"
              stroke={tightenRatio > 0.8 ? "#14532d" : "#92400e"}
              strokeWidth={6.5 - tightenRatio * 1.2}
              strokeLinecap="round"
            />
          );
        })}

        {/* THICK STRAIGHT BLUE SHOCK LEADER (never bent in a U!) */}
        <SmoothRopeSvg
          d={`M ${LEADER_START_X} ${LEADER_Y} L ${LEADER_END_X} ${LEADER_Y}`}
          color="#0284c7"
          width={12}
        />

        {/* FRONT criss-cross PE weave hugging the straight blue leader */}
        {stepIdx === 0 && (
          <SmoothRopeSvg
            d={
              crossed
                ? `M 96 ${LEADER_Y + 62} L 236 ${LEADER_Y - 62}`
                : `M 96 ${LEADER_Y + 62} L 188 ${LEADER_Y + 18}`
            }
            color="#f59e0b"
            width={6.5}
          />
        )}
        {Array.from({ length: weaveCount }, (_, i) => {
          const x = WEAVE_START_X + i * weaveStep;
          const up = i % 2 === 0;
          return (
            <path
              key={`wf-${i}`}
              d={`M ${x} ${up ? LEADER_Y + weaveAmp : LEADER_Y - weaveAmp} L ${x + weaveStep} ${up ? LEADER_Y - weaveAmp : LEADER_Y + weaveAmp}`}
              fill="none"
              stroke={weaveColor}
              strokeWidth={6.5 - tightenRatio * 1.2}
              strokeLinecap="round"
            />
          );
        })}

        {/* Tightened sleek sleeve overlay on Steps 4–5 */}
        {tightenRatio > 0.55 && (
          <rect
            x={WEAVE_START_X - 4}
            y={LEADER_Y - 10 + tightenRatio * 2}
            width={Math.max(24, weaveEndX - WEAVE_START_X + 8)}
            height={20 - tightenRatio * 4}
            rx={9}
            fill={weaveColor}
            fillOpacity="0.32"
            stroke={weaveColor}
            strokeWidth="2.5"
          />
        )}

        {/* Half Hitch 2× rings */}
        {Array.from({ length: hitches }, (_, i) => {
          const hx = weaveEndX + 20 + i * 32 - tightenRatio * 12 * (i + 1);
          return (
            <ellipse
              key={`hh-${i}`}
              cx={hx}
              cy={LEADER_Y}
              rx="6.5"
              ry={14 - tightenRatio * 4}
              fill="none"
              stroke={stepIdx >= 4 ? "#16a34a" : "#f59e0b"}
              strokeWidth="5.5"
            />
          );
        })}

        {/* Excess PE tag end on Step 5 before cut */}
        {stepIdx === 4 && !snipped && (
          <SmoothRopeSvg
            d={`M ${weaveEndX + 28} ${LEADER_Y} L 502 ${LEADER_Y - 12}`}
            color="#f59e0b"
            width={6.5}
          />
        )}

        {/* Splash droplets */}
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

        {/* Step 4 water droplet */}
        {stepIdx === 3 && wetDrops < 2 && (
          <g className="cursor-pointer">
            <circle cx={268} cy={104} r="32" fill="#0ea5e9" opacity="0.2" className="animate-ripple" />
            <path
              d="M268 72 C248 100 244 116 244 124 A24 24 0 0 0 292 124 C292 116 288 100 268 72 Z"
              fill="#0ea5e9"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <text x="268" y="128" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
              {wetDrops}/2
            </text>
            <GhostHandCue x={298} y={132} />
          </g>
        )}

        {/* Step 5 brass scissors */}
        {stepIdx === 4 && !snipped && (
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
        <CalloutPill x={112} y={248} text="Leader Lurus (Biru)" bg="#0284c7" border="#e0f2fe" />
        <CalloutPill x={488} y={248} text="Senar PE (Oranye)" bg="#d97706" border="#fef3c7" />

        {stepIdx === 1 && (
          <g transform="translate(300, 272)">
            <rect x="-82" y="-20" width="164" height="40" rx="20" fill="#fffaf0" fillOpacity="0.95" stroke="#0284c7" strokeWidth="3" />
            <text x="0" y="5" textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="900">
              {weaves} / {targetWeaves} anyaman
            </text>
          </g>
        )}
        {stepIdx >= 4 && (
          <CalloutPill x={270} y={76} text="Anyaman Ramping FG" bg="#15803d" border="#bbf7d0" />
        )}
      </svg>

      {/* Accessible quick controls */}
      {stepIdx === 0 && (
        <button
          type="button"
          onClick={() => {
            playClick(muted);
            setCrossed(true);
            finishStep({ mistakes: 0, zone: "perfect" }, 340);
          }}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#f59e0b] border-[#b45309] text-[#281a0f] text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          Silangkan PE di Atas Leader →
        </button>
      )}
      {stepIdx === 1 && (
        <button
          type="button"
          onClick={advanceWeave}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#f59e0b] border-[#b45309] text-[#281a0f] text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          {expectedSide === "up" ? "↑ Anyam Atas" : "↓ Anyam Bawah"} ({weaves}/{targetWeaves})
        </button>
      )}
      {stepIdx === 2 && (
        <button
          type="button"
          onClick={() => {
            const next = Math.min(2, hitches + 1);
            playClick(muted);
            setHitches(next);
            if (next >= 2) {
              finishStep({ mistakes: 0, zone: "perfect" }, 280);
            }
          }}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          Kunci Half Hitch ({hitches}/2)
        </button>
      )}
      {stepIdx === 3 && wetDrops >= 2 && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
          <div className="w-[min(86vw,340px)] h-4 rounded-full bg-[#0f172a]/80 border-2 border-white overflow-hidden shadow-lg">
            <div
              className="h-full bg-gradient-to-r from-[#0ea5e9] via-[#22c55e] to-[#15803d] transition-[width] duration-75"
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
              ? `Menggigit Leader... ${pullPct}%`
              : "TAHAN: TARIK RAMPING (atau Spasi)"}
          </button>
        </div>
      )}
      {stepIdx === 4 && !snipped && (
        <button
          type="button"
          onClick={triggerCut}
          className="btn-game absolute bottom-14 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#ef4444] border-[#991b1b] text-white text-xs sm:text-sm font-black shadow-xl cursor-pointer"
        >
          <Scissors className="w-4 h-4" />
          Gunting Sisa (Sisakan 2 mm)
        </button>
      )}
    </div>
  );
}
