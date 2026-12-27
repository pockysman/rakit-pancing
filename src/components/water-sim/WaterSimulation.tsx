"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, ArrowRight, Waves, Star } from "lucide-react";
import type { RigDefinition, SimType } from "@/types/game";
import { playBiteAlert, playCastSplash, playStrikeSuccess } from "@/lib/sound";

type SimPhase = "ready" | "casting" | "bite" | "caught";

interface WaterSimulationProps {
  rig: RigDefinition;
  earnedStars: 1 | 2 | 3;
  muted: boolean;
  hasNextRig: boolean;
  onBackToWorkbench: () => void;
  onNextRig: () => void;
  onBackToMap: () => void;
}

function getBackdropColors(category: RigDefinition["category"]) {
  switch (category) {
    case "sungai":
      return {
        skyTop: "#bae6fd",
        skyBottom: "#e0f2fe",
        waterTop: "#22d3ee",
        waterMid: "#0891b2",
        waterBottom: "#155e75",
        floorTop: "#78716c",
        floorBottom: "#44403c",
        bankTop: "#16a34a",
        bankDirt: "#713f12",
      };
    case "laut":
      return {
        skyTop: "#7dd3fc",
        skyBottom: "#dbeafe",
        waterTop: "#0ea5e9",
        waterMid: "#0369a1",
        waterBottom: "#082f49",
        floorTop: "#b45309",
        floorBottom: "#451a03",
        bankTop: "#0f766e",
        bankDirt: "#57534e",
      };
    case "casting":
      return {
        skyTop: "#fde68a",
        skyBottom: "#e0f2fe",
        waterTop: "#2dd4bf",
        waterMid: "#0f766e",
        waterBottom: "#134e4a",
        floorTop: "#57534e",
        floorBottom: "#292524",
        bankTop: "#15803d",
        bankDirt: "#78350f",
      };
    default:
      return {
        skyTop: "#bae6fd",
        skyBottom: "#e0f2fe",
        waterTop: "#38bdf8",
        waterMid: "#0284c7",
        waterBottom: "#0c4a6e",
        floorTop: "#854d0e",
        floorBottom: "#451a03",
        bankTop: "#16a34a",
        bankDirt: "#78350f",
      };
  }
}

function getFishPalette(simType: SimType) {
  switch (simType) {
    case "sea-bottom":
      return { body: "#f87171", stripe: "#dc2626", fin: "#b91c1c" };
    case "sea-livebait":
      return { body: "#93c5fd", stripe: "#1d4ed8", fin: "#2563eb" };
    case "casting-retrieve":
      return { body: "#4ade80", stripe: "#166534", fin: "#14532d" };
    case "river-bottom":
      return { body: "#fdba74", stripe: "#9a3412", fin: "#7c2d12" };
    default:
      return { body: "#cbd5e1", stripe: "#64748b", fin: "#475569" };
  }
}

function renderRigGeometry(simType: SimType) {
  switch (simType) {
    case "float-calm":
      return (
        <g>
          <line x1="390" y1="88" x2="390" y2="262" stroke="#f8fafc" strokeWidth="1.9" />
          <ellipse cx="390" cy="95" rx="4.5" ry="3.2" fill="#1e293b" stroke="#f8fafc" strokeWidth="1" />
          <line x1="390" y1="96" x2="390" y2="132" stroke="#f8fafc" strokeWidth="2.2" />
          <ellipse cx="390" cy="115" rx="9" ry="18" fill="#ef4444" stroke="#ffffff" strokeWidth="1.6" />
          <rect x="382" y="114" width="16" height="8" rx="2" fill="#ffffff" />
          <ellipse cx="390" cy="100" rx="3" ry="6" fill="#facc15" />
          <ellipse cx="390" cy="196" rx="6.5" ry="8.5" fill="#475569" stroke="#e2e8f0" strokeWidth="1.4" />
          <circle cx="390" cy="224" r="4" fill="#eab308" />
          <path d="M390 262 v13 a8 8 0 0 1 -16 0 v-3" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="375" cy="276" r="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.3" />
        </g>
      );

    case "bottom-sliding":
      return (
        <g>
          <path d="M300 112 L386 346 L468 346" stroke="#f8fafc" strokeWidth="1.9" fill="none" />
          <ellipse cx="386" cy="346" rx="13" ry="8" fill="#475569" stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="386" cy="346" r="2.5" fill="#0f172a" />
          <ellipse cx="408" cy="346" rx="4.5" ry="3" fill="#1e293b" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="426" cy="346" r="4" fill="#eab308" />
          <path d="M468 346 v-10 a7 7 0 0 1 14 0" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="477" cy="336" r="5.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.3" />
        </g>
      );

    case "float-double":
      return (
        <g>
          <line x1="390" y1="88" x2="390" y2="232" stroke="#f8fafc" strokeWidth="1.9" />
          <ellipse cx="390" cy="95" rx="4.5" ry="3" fill="#1e293b" stroke="#f8fafc" strokeWidth="1" />
          <ellipse cx="390" cy="115" rx="9" ry="18" fill="#ef4444" stroke="#ffffff" strokeWidth="1.6" />
          <rect x="382" y="114" width="16" height="8" rx="2" fill="#ffffff" />
          <ellipse cx="390" cy="100" rx="3" ry="6" fill="#facc15" />
          <ellipse cx="390" cy="184" rx="6.5" ry="8" fill="#475569" stroke="#e2e8f0" strokeWidth="1.4" />
          <rect x="385" y="227" width="10" height="10" rx="2" fill="#eab308" />
          <line x1="390" y1="232" x2="348" y2="262" stroke="#f8fafc" strokeWidth="1.7" />
          <path d="M348 262 v10 a6 6 0 0 1 -12 0" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
          <circle cx="338" cy="272" r="4.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
          <line x1="390" y1="232" x2="416" y2="304" stroke="#f8fafc" strokeWidth="1.7" />
          <path d="M416 304 v10 a6 6 0 0 1 -12 0" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
          <circle cx="406" cy="314" r="4.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
        </g>
      );

    case "river-bottom":
      return (
        <g>
          <line x1="382" y1="112" x2="382" y2="342" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="382" cy="176" r="4.5" fill="#eab308" />
          <path d="M382 232 Q428 228 456 244" stroke="#38bdf8" strokeWidth="2" fill="none" />
          <circle cx="382" cy="232" r="4" fill="#eab308" />
          <path d="M456 244 v12 a7 7 0 0 1 -14 0" fill="none" stroke="#f8fafc" strokeWidth="2.3" />
          <circle cx="444" cy="256" r="5" fill="#dc2626" stroke="#fecaca" strokeWidth="1.3" />
          <path d="M382 320 L394 345 L382 354 L370 345 Z" fill="#475569" stroke="#e2e8f0" strokeWidth="1.6" />
        </g>
      );

    case "river-float":
      return (
        <g>
          <line x1="390" y1="84" x2="390" y2="262" stroke="#f8fafc" strokeWidth="1.8" />
          <ellipse cx="390" cy="88" rx="4" ry="3" fill="#1e293b" stroke="#f8fafc" strokeWidth="1" />
          <path d="M390 92 L396 112 L394 142 L390 150 L386 142 L384 112 Z" fill="#f97316" stroke="#fff7ed" strokeWidth="1.4" />
          <rect x="386" y="114" width="8" height="10" fill="#fef08a" />
          <line x1="390" y1="82" x2="390" y2="95" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="390" cy="198" r="5" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.3" />
          <circle cx="390" cy="228" r="3.5" fill="#eab308" />
          <path d="M390 262 v12 a6.5 6.5 0 0 1 -13 0" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
          <circle cx="378" cy="274" r="4.5" fill="#84cc16" stroke="#ecfccb" strokeWidth="1.2" />
        </g>
      );

    case "sea-bottom":
      return (
        <g>
          <line x1="382" y1="112" x2="382" y2="338" stroke="#f8fafc" strokeWidth="2.2" />
          <circle cx="382" cy="160" r="5" fill="#f59e0b" />
          <path d="M382 280 C368 292 368 326 382 338 C396 326 396 292 382 280 Z" fill="#334155" stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="382" cy="236" r="4.5" fill="#eab308" />
          <path d="M382 236 L448 258" stroke="#cbd5e1" strokeWidth="2.6" strokeDasharray="6 2" />
          <path d="M448 258 v14 a8 8 0 0 1 -16 0" fill="none" stroke="#f8fafc" strokeWidth="2.8" />
          <path d="M428 274 Q436 266 444 276 Q436 286 428 274 Z" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.3" />
        </g>
      );

    case "sea-livebait":
      return (
        <g>
          <line x1="342" y1="112" x2="382" y2="178" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="382" cy="178" r="5.5" fill="#f59e0b" />
          <line x1="382" y1="184" x2="416" y2="212" stroke="#cbd5e1" strokeWidth="2.8" strokeDasharray="5 2" />
          <g className="animate-live-bait">
            <ellipse cx="426" cy="222" rx="22" ry="10" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="1.5" />
            <path d="M448 222 L462 212 L459 222 L462 232 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.2" />
            <circle cx="412" cy="220" r="2.2" fill="#0f172a" />
            <circle cx="422" cy="212" r="3" fill="#facc15" />
            <circle cx="440" cy="214" r="3" fill="#facc15" />
          </g>
        </g>
      );

    case "casting-retrieve":
      return (
        <g className="animate-lure-retrieve">
          <path d="M490 220 Q470 210 452 218" stroke="#2dd4bf" strokeWidth="2.4" fill="none" />
          <circle cx="468" cy="214" r="3.5" fill="#eab308" />
          <path d="M452 218 L442 226 L440 212 Z" fill="#475569" stroke="#e2e8f0" strokeWidth="1.4" />
          <path d="M442 220 C432 216 420 219 412 224 C406 228 400 232 394 226" stroke="#84cc16" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="436" cy="219" r="2" fill="#0f172a" />
        </g>
      );
  }
}

export function WaterSimulation({
  rig,
  earnedStars,
  muted,
  hasNextRig,
  onBackToWorkbench,
  onNextRig,
  onBackToMap,
}: WaterSimulationProps) {
  const [phase, setPhase] = useState<SimPhase>("ready");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const colors = getBackdropColors(rig.category);
  const fish = getFishPalette(rig.simType);
  const isFloatRig = rig.simType === "float-calm" || rig.simType === "float-double" || rig.simType === "river-float";
  const showRiverCurrent = rig.category === "sungai";

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleCast() {
    clearTimer();
    playCastSplash(muted);
    setPhase("casting");
    timerRef.current = setTimeout(() => {
      playBiteAlert(muted);
      setPhase("bite");
    }, 3200);
  }

  function handleStrike() {
    clearTimer();
    playStrikeSuccess(muted);
    setPhase("caught");
  }

  function handleRetry() {
    clearTimer();
    setPhase("ready");
  }

  const linePath =
    phase === "ready"
      ? "M242 29 Q242 35 242 42"
      : rig.simType === "sea-livebait"
        ? "M242 29 Q295 40 342 112"
        : rig.simType === "casting-retrieve"
          ? "M242 29 Q360 72 486 220"
          : rig.simType === "bottom-sliding"
            ? "M242 29 Q270 50 300 112"
            : "M242 29 Q320 42 390 88";

  const statusText =
    phase === "ready"
      ? "Siap Lempar"
      : phase === "casting"
        ? "Menunggu Sambaran"
        : phase === "bite"
          ? "IKAN MENYAMBAR!"
          : "STRIKE Berhasil!";

  return (
    <div className="space-y-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToWorkbench}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer hover:border-[var(--primary)] transition shrink-0"
          >
            ← Meja Rakit
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate">
              Simulasi Uji di Air — {rig.name}
            </h2>
            <p className="text-xs text-[var(--fg-muted)] truncate">{rig.spotCondition}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold">
          <Waves className="w-3.5 h-3.5 text-[var(--primary)]" />
          {statusText}
        </span>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 space-y-4 card-shadow">
        <div className="relative w-full rounded-xl overflow-hidden border border-[var(--border)]">
          <svg
            viewBox="0 0 760 400"
            className="w-full h-auto block"
            role="img"
            aria-label={`Simulasi penampang air untuk ${rig.name}`}
          >
            <defs>
              <linearGradient id={`sky-${rig.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.skyTop} />
                <stop offset="100%" stopColor={colors.skyBottom} />
              </linearGradient>
              <linearGradient id={`water-${rig.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.waterTop} stopOpacity="0.9" />
                <stop offset="55%" stopColor={colors.waterMid} stopOpacity="0.95" />
                <stop offset="100%" stopColor={colors.waterBottom} />
              </linearGradient>
              <linearGradient id={`floor-${rig.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.floorTop} />
                <stop offset="100%" stopColor={colors.floorBottom} />
              </linearGradient>
              <clipPath id={`clip-${rig.id}`}>
                <rect x="0" y="106" width="760" height="294" />
              </clipPath>
            </defs>

            <rect x="0" y="0" width="760" height="118" fill={`url(#sky-${rig.id})`} />
            <g fill="#ffffff" opacity="0.72">
              <ellipse cx="150" cy="40" rx="44" ry="15" />
              <ellipse cx="182" cy="34" rx="26" ry="13" />
              <ellipse cx="590" cy="45" rx="50" ry="16" />
              <ellipse cx="626" cy="38" rx="28" ry="13" />
            </g>
            <circle cx="692" cy="36" r="19" fill="#fde047" opacity="0.9" />

            <path d="M0 90 Q85 88 126 118 L0 118 Z" fill={colors.bankDirt} />
            <path d="M0 88 Q82 84 114 102 L0 102 Z" fill={colors.bankTop} />

            <rect x="0" y="112" width="760" height="248" fill={`url(#water-${rig.id})`} />

            <g clipPath={`url(#clip-${rig.id})`}>
              <g className="animate-wave" opacity="0.45">
                <path
                  d="M-40 112 Q-20 106 0 112 T40 112 T80 112 T120 112 T160 112 T200 112 T240 112 T280 112 T320 112 T360 112 T400 112 T440 112 T480 112 T520 112 T560 112 T600 112 T640 112 T680 112 T720 112 T760 112 T800 112 T840 112 L840 128 L-40 128 Z"
                  fill="#e0f2fe"
                />
              </g>
              <polygon points="240,112 310,112 245,360 165,360" fill="#bae6fd" opacity="0.11" />
              <polygon points="460,112 525,112 505,360 398,360" fill="#bae6fd" opacity="0.09" />
            </g>

            {showRiverCurrent && (
              <g stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" fill="none">
                <g className="animate-current">
                  <path d="M90 175 H155 M145 167 L157 175 L145 183" />
                </g>
                <g className="animate-current" style={{ animationDelay: "0.7s" }}>
                  <path d="M220 250 H285 M275 242 L287 250 L275 258" />
                </g>
                <g className="animate-current" style={{ animationDelay: "1.3s" }}>
                  <path d="M515 205 H580 M570 197 L582 205 L570 213" />
                </g>
              </g>
            )}

            <g stroke="#bae6fd" strokeWidth="1" strokeDasharray="4 5" opacity="0.32">
              <line x1="20" y1="196" x2="740" y2="196" />
              <line x1="20" y1="280" x2="740" y2="280" />
            </g>
            <g fill="#e0f2fe" fontSize="12" fontWeight="600" opacity="0.9">
              <text x="16" y="135">Permukaan</text>
              <text x="16" y="191">Lapisan Tengah</text>
              <text x="16" y="276">Dekat Dasar</text>
            </g>

            <path
              d="M0 356 Q160 342 320 358 T640 352 Q710 348 760 358 L760 400 L0 400 Z"
              fill={`url(#floor-${rig.id})`}
            />

            <ellipse cx="220" cy="358" rx="28" ry="11" fill="#475569" />
            <ellipse cx="550" cy="357" rx="36" ry="13" fill={rig.category === "laut" ? "#9a3412" : "#334155"} />
            <ellipse cx="585" cy="360" rx="20" ry="9" fill={rig.category === "laut" ? "#c2410c" : "#475569"} />

            <g className="plant-sway" stroke={rig.category === "laut" ? "#fb7185" : "#22c55e"} strokeWidth="5" strokeLinecap="round" fill="none">
              <path d="M120 356 Q108 318 124 285" />
              <path d="M135 356 Q148 322 136 296" strokeWidth="4" />
            </g>
            <g className="plant-sway" stroke={rig.category === "laut" ? "#f472b6" : "#16a34a"} strokeWidth="5" strokeLinecap="round" fill="none">
              <path d="M652 356 Q638 310 658 274" />
              <path d="M668 356 Q682 322 666 290" strokeWidth="4" />
            </g>

            {/* Fishing rod */}
            <g className={phase === "bite" && !isFloatRig ? "animate-rod-shake" : ""}>
              <path d="M36 96 L220 36" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
              <path d="M170 52 L242 29" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="80" cy="86" r="7" fill="#475569" stroke="#e2e8f0" strokeWidth="2" />
            </g>

            {/* Cast line */}
            <path d={linePath} stroke="#f8fafc" strokeWidth="1.9" fill="none" opacity="0.9" />

            {phase === "ready" && (
              <g>
                <line x1="242" y1="42" x2="242" y2="92" stroke="#f8fafc" strokeWidth="1.6" />
                {isFloatRig && <ellipse cx="242" cy="56" rx="5" ry="11" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />}
                <circle cx="242" cy="76" r="4.5" fill="#64748b" />
                <path d="M242 80 v10 a4 4 0 0 1 -8 0" stroke="#e2e8f0" strokeWidth="2" fill="none" />
              </g>
            )}

            {phase !== "ready" && (
              <g>
                {phase === "bite" && (
                  <g>
                    <ellipse
                      cx={rig.simType === "casting-retrieve" ? 375 : 390}
                      cy="112"
                      rx="28"
                      ry="7"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2.4"
                      className="animate-ripple"
                    />
                    <ellipse
                      cx={rig.simType === "casting-retrieve" ? 375 : 390}
                      cy="112"
                      rx="28"
                      ry="7"
                      fill="none"
                      stroke="#bae6fd"
                      strokeWidth="2"
                      className="animate-ripple"
                      style={{ animationDelay: "0.45s" }}
                    />
                  </g>
                )}

                <g
                  className={
                    phase === "bite"
                      ? isFloatRig
                        ? "animate-dip"
                        : ""
                      : isFloatRig
                        ? "animate-bob"
                        : ""
                  }
                >
                  {renderRigGeometry(rig.simType)}
                </g>

                {/* Educational callouts (hide during caught banner to avoid overlap) */}
                {phase !== "caught" && (
                  <g fontSize="12" fontWeight="600">
                    {rig.simCallouts.slice(0, 4).map((callout, idx) => {
                      const positions = [
                        { x: 470, y: 74 },
                        { x: 470, y: 120 },
                        { x: 470, y: 190 },
                        { x: 112, y: 292 },
                      ];
                      const pos = positions[idx];
                      return (
                        <g key={callout.label}>
                          <rect
                            x={pos.x}
                            y={pos.y}
                            width="230"
                            height="26"
                            rx="7"
                            fill="#0f172a"
                            opacity="0.82"
                          />
                          <text x={pos.x + 10} y={pos.y + 17} fill="#ffffff">
                            {callout.label}: {callout.detail}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </g>
            )}

            {/* Target Fish */}
            <g
              transform={
                rig.simType === "bottom-sliding"
                  ? "translate(600, 326)"
                  : rig.simType === "sea-livebait"
                    ? "translate(605, 224)"
                    : "translate(565, 272)"
              }
            >
              <g className={phase === "casting" ? "animate-fish-approach" : "animate-fish-idle"}>
                <path d="M28 0 L48 -14 L44 0 L48 14 Z" fill={fish.fin} stroke="#0f172a" strokeWidth="1.2" />
                <path d="M-8 -12 Q6 -24 22 -10 Z" fill={fish.stripe} />
                <path d="M-4 12 Q8 22 18 10 Z" fill={fish.fin} />
                <ellipse cx="4" cy="0" rx="28" ry="14" fill={fish.body} stroke="#0f172a" strokeWidth="1.4" />
                <path d="M-4 -10 Q-2 0 -4 10 M6 -11 Q8 0 6 11 M16 -9 Q18 0 16 9" stroke={fish.stripe} strokeWidth="2.4" fill="none" opacity="0.7" />
                <circle cx="-13" cy="-3" r="3" fill="#0f172a" />
                <circle cx="-14" cy="-4" r="1" fill="#ffffff" />
                <path d="M-24 2 Q-20 5 -16 3" stroke="#0f172a" strokeWidth="1.8" fill="none" />
              </g>
            </g>

            {phase === "caught" && (
              <g>
                <rect x="195" y="138" width="370" height="90" rx="16" fill="#0f172a" opacity="0.93" stroke="#facc15" strokeWidth="2.5" />
                <text x="380" y="174" textAnchor="middle" fill="#facc15" fontSize="18" fontWeight="800">
                  STRIKE! {rig.catchFishName.toUpperCase()} NAIK!
                </text>
                <text x="380" y="202" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="500">
                  Rangkaian {rig.name} bekerja sempurna di air!
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Simulation Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold">
              {phase === "ready" && "Rangkaian siap diuji di air!"}
              {phase === "casting" && "Umpan bekerja di zona target..."}
              {phase === "bite" && (isFloatRig ? "Pelampung menukik! Cepat tarik!" : "Joran bergetar kuat! Cepat tarik!")}
              {phase === "caught" && `Mantap! ${rig.catchFishName} berhasil diangkat!`}
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              {phase === "ready" && "Tekan Lempar Umpan untuk melihat posisi tiap komponen di dalam air hingga ikan menyambar."}
              {phase === "casting" && `Target ikan (${rig.targetFish.join(", ")}) sedang mendekati umpan.`}
              {phase === "bite" && "Ini adalah tanda ikan sudah memakan umpan—segera klik TARIK / STRIKE!"}
              {phase === "caught" && "Progres dan bintangmu sudah tersimpan otomatis di browser ini."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {phase === "ready" && (
              <button
                type="button"
                onClick={handleCast}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
              >
                Lempar Umpan
              </button>
            )}
            {phase === "bite" && (
              <button
                type="button"
                onClick={handleStrike}
                className="px-5 py-2.5 rounded-xl bg-[var(--error)] text-white text-xs font-bold cursor-pointer animate-strike-btn shadow-lg"
              >
                TARIK / STRIKE!
              </button>
            )}
            {phase === "caught" && (
              <>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer hover:border-[var(--primary)] transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Uji
                </button>
                {hasNextRig && (
                  <button
                    type="button"
                    onClick={onNextRig}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] text-xs font-bold cursor-pointer transition"
                  >
                    Rangkaian Berikutnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBackToMap}
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold cursor-pointer hover:border-[var(--primary)] transition"
                >
                  Kembali ke Peta
                </button>
              </>
            )}
          </div>
        </div>

        {phase === "caught" && (
          <div className="rounded-xl border border-[var(--success)] bg-[var(--success-bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[var(--success)]">
                  Ringkasan Pelajaran: {rig.name}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[var(--warning)]" aria-label={`Meraih ${earnedStars} dari 3 bintang`}>
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className="w-4 h-4"
                      fill={n <= earnedStars ? "currentColor" : "none"}
                    />
                  ))}
                </span>
              </div>
              <p className="text-xs text-[var(--fg)] leading-relaxed">
                {rig.lessonSummary}
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] font-semibold shrink-0">
              {rig.categoryLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
