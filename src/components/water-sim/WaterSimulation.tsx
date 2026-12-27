"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, ArrowRight, Waves, Star } from "lucide-react";
import type { RigCategory, RigDefinition, SimType } from "@/types/game";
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

const SCENE_IMAGE: Record<RigCategory, string> = {
  kolam: "/assets/scene-kolam.jpg",
  sungai: "/assets/scene-sungai.jpg",
  laut: "/assets/scene-laut.jpg",
  casting: "/assets/scene-casting.jpg",
};

function getFishPalette(simType: SimType) {
  switch (simType) {
    case "sea-bottom":
      return { body: "#f87171", stripe: "#b91c1c", fin: "#dc2626" };
    case "sea-livebait":
      return { body: "#93c5fd", stripe: "#1d4ed8", fin: "#2563eb" };
    case "casting-retrieve":
      return { body: "#4ade80", stripe: "#166534", fin: "#15803d" };
    case "river-bottom":
      return { body: "#fdba74", stripe: "#9a3412", fin: "#c2410c" };
    default:
      return { body: "#e2e8f0", stripe: "#475569", fin: "#64748b" };
  }
}

function renderRigGeometry(simType: SimType) {
  switch (simType) {
    case "float-calm":
      return (
        <g>
          <line x1="390" y1="88" x2="390" y2="262" stroke="#f8fafc" strokeWidth="2.4" />
          <ellipse cx="390" cy="95" rx="5" ry="3.5" fill="#1e293b" stroke="#ffffff" strokeWidth="1.2" />
          <ellipse cx="390" cy="115" rx="10" ry="19" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
          <rect x="381" y="114" width="18" height="8" rx="2" fill="#ffffff" />
          <ellipse cx="390" cy="99" rx="3.5" ry="6.5" fill="#facc15" />
          <ellipse cx="390" cy="196" rx="7" ry="9" fill="#475569" stroke="#f1f5f9" strokeWidth="1.6" />
          <circle cx="390" cy="224" r="4.5" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
          <path d="M390 262 v13 a8 8 0 0 1 -16 0 v-3" fill="none" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="375" cy="276" r="5.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
        </g>
      );
    case "bottom-sliding":
      return (
        <g>
          <path d="M300 112 L386 346 L468 346" stroke="#f8fafc" strokeWidth="2.4" fill="none" />
          <ellipse cx="386" cy="346" rx="14" ry="9" fill="#475569" stroke="#f1f5f9" strokeWidth="1.8" />
          <ellipse cx="408" cy="346" rx="5" ry="3.2" fill="#1e293b" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="426" cy="346" r="4.5" fill="#eab308" />
          <path d="M468 346 v-10 a7 7 0 0 1 14 0" fill="none" stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="477" cy="336" r="6" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
        </g>
      );
    case "float-double":
      return (
        <g>
          <line x1="390" y1="88" x2="390" y2="232" stroke="#f8fafc" strokeWidth="2.4" />
          <ellipse cx="390" cy="115" rx="10" ry="19" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
          <rect x="381" y="114" width="18" height="8" rx="2" fill="#ffffff" />
          <ellipse cx="390" cy="184" rx="7" ry="8.5" fill="#475569" stroke="#f1f5f9" strokeWidth="1.4" />
          <rect x="384" y="226" width="12" height="12" rx="2.5" fill="#eab308" />
          <line x1="390" y1="232" x2="348" y2="262" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="338" cy="272" r="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.3" />
          <line x1="390" y1="232" x2="416" y2="304" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="406" cy="314" r="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.3" />
        </g>
      );
    case "river-bottom":
      return (
        <g>
          <line x1="382" y1="112" x2="382" y2="342" stroke="#f8fafc" strokeWidth="2.4" />
          <circle cx="382" cy="176" r="5" fill="#eab308" />
          <path d="M382 232 Q428 228 456 244" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
          <path d="M456 244 v12 a7 7 0 0 1 -14 0" fill="none" stroke="#f8fafc" strokeWidth="2.6" />
          <circle cx="444" cy="256" r="5.5" fill="#dc2626" stroke="#fecaca" strokeWidth="1.4" />
          <path d="M382 320 L395 346 L382 356 L369 346 Z" fill="#475569" stroke="#f1f5f9" strokeWidth="1.8" />
        </g>
      );
    case "river-float":
      return (
        <g>
          <line x1="390" y1="84" x2="390" y2="262" stroke="#f8fafc" strokeWidth="2.2" />
          <path d="M390 92 L397 112 L395 142 L390 150 L385 142 L383 112 Z" fill="#f97316" stroke="#fff7ed" strokeWidth="1.8" />
          <line x1="390" y1="80" x2="390" y2="95" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="390" cy="198" r="5.5" fill="#64748b" stroke="#f1f5f9" strokeWidth="1.4" />
          <circle cx="390" cy="228" r="4" fill="#eab308" />
          <circle cx="378" cy="274" r="5" fill="#84cc16" stroke="#ecfccb" strokeWidth="1.4" />
        </g>
      );
    case "sea-bottom":
      return (
        <g>
          <line x1="382" y1="112" x2="382" y2="338" stroke="#f8fafc" strokeWidth="2.6" />
          <circle cx="382" cy="160" r="5.5" fill="#f59e0b" />
          <path d="M382 280 C368 292 368 326 382 338 C396 326 396 292 382 280 Z" fill="#334155" stroke="#f1f5f9" strokeWidth="1.8" />
          <path d="M382 236 L448 258" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="6 2" />
          <path d="M448 258 v14 a8 8 0 0 1 -16 0" fill="none" stroke="#f8fafc" strokeWidth="3" />
          <path d="M428 274 Q436 266 444 276 Q436 286 428 274 Z" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.4" />
        </g>
      );
    case "sea-livebait":
      return (
        <g>
          <line x1="342" y1="112" x2="382" y2="178" stroke="#f8fafc" strokeWidth="2.4" />
          <circle cx="382" cy="178" r="6" fill="#f59e0b" />
          <line x1="382" y1="184" x2="416" y2="212" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="5 2" />
          <g className="animate-live-bait">
            <ellipse cx="426" cy="222" rx="22" ry="10" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="1.8" />
            <path d="M448 222 L462 212 L459 222 L462 232 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.2" />
            <circle cx="412" cy="220" r="2.2" fill="#0f172a" />
          </g>
        </g>
      );
    case "casting-retrieve":
      return (
        <g className="animate-lure-retrieve">
          <path d="M490 220 Q470 210 452 218" stroke="#2dd4bf" strokeWidth="2.6" fill="none" />
          <circle cx="468" cy="214" r="4" fill="#eab308" />
          <path d="M452 218 L442 226 L440 212 Z" fill="#475569" stroke="#f1f5f9" strokeWidth="1.4" />
          <path d="M442 220 C432 216 420 219 412 224 C406 228 400 232 394 226" stroke="#84cc16" strokeWidth="7" strokeLinecap="round" fill="none" />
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

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const fish = getFishPalette(rig.simType);
  const isFloatRig =
    rig.simType === "float-calm" ||
    rig.simType === "float-double" ||
    rig.simType === "river-float";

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
    }, 3100);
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

  return (
    <div className="space-y-4">
      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToWorkbench}
            className="btn-game px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer shrink-0"
          >
            ← Rakit &amp; Ikat
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold truncate">
              Uji di Air — {rig.name}
            </h2>
            <p className="text-xs text-[var(--fg-muted)] truncate">{rig.spotCondition}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-extrabold">
          <Waves className="w-3.5 h-3.5 text-[var(--primary)]" />
          {phase === "ready"
            ? "Siap Lempar"
            : phase === "casting"
              ? "Menunggu Sambaran"
              : phase === "bite"
                ? "IKAN MENYAMBAR!"
                : "STRIKE Berhasil!"}
        </span>
      </div>

      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl p-3 sm:p-4 space-y-4 card-shadow">
        <div className="relative w-full rounded-2xl overflow-hidden border-3 border-[var(--border)]">
          <svg
            viewBox="0 0 760 400"
            className="w-full h-auto block"
            role="img"
            aria-label={`Simulasi penampang air untuk ${rig.name}`}
          >
            {/* HD Illustrated Underwater Scene */}
            <image
              href={SCENE_IMAGE[rig.category]}
              x="0"
              y="0"
              width="760"
              height="400"
              preserveAspectRatio="xMidYMid slice"
            />

            {/* Subtle river current flow indicators */}
            {rig.category === "sungai" && (
              <g stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" fill="none">
                <g className="animate-current">
                  <path d="M90 175 H155 M145 167 L157 175 L145 183" />
                </g>
                <g className="animate-current" style={{ animationDelay: "0.7s" }}>
                  <path d="M220 250 H285 M275 242 L287 250 L275 258" />
                </g>
              </g>
            )}

            {/* Fishing rod */}
            <g className={phase === "bite" && !isFloatRig ? "animate-rod-shake" : ""}>
              <path d="M36 96 L220 36" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
              <path d="M170 52 L242 29" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="80" cy="86" r="8" fill="#475569" stroke="#f1f5f9" strokeWidth="2.2" />
            </g>

            {/* Cast line */}
            <path d={linePath} stroke="#ffffff" strokeWidth="2.2" fill="none" />

            {phase === "ready" && (
              <g>
                <line x1="242" y1="42" x2="242" y2="92" stroke="#ffffff" strokeWidth="2" />
                {isFloatRig && (
                  <ellipse cx="242" cy="56" rx="6" ry="12" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                )}
                <circle cx="242" cy="76" r="5" fill="#64748b" stroke="#ffffff" strokeWidth="1.2" />
              </g>
            )}

            {phase !== "ready" && (
              <g>
                {phase === "bite" && (
                  <ellipse
                    cx={rig.simType === "casting-retrieve" ? 375 : 390}
                    cy="112"
                    rx="30"
                    ry="8"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                    className="animate-ripple"
                  />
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

                {phase !== "caught" && (
                  <g fontSize="12" fontWeight="700">
                    {rig.simCallouts.slice(0, 4).map((callout, idx) => {
                      const pos = [
                        { x: 470, y: 74 },
                        { x: 470, y: 120 },
                        { x: 470, y: 190 },
                        { x: 108, y: 292 },
                      ][idx];
                      return (
                        <g key={callout.label}>
                          <rect
                            x={pos.x}
                            y={pos.y}
                            width="234"
                            height="28"
                            rx="14"
                            fill="#0f172a"
                            opacity="0.82"
                            stroke="#ffffff"
                            strokeOpacity="0.25"
                            strokeWidth="1.2"
                          />
                          <text x={pos.x + 12} y={pos.y + 18} fill="#ffffff">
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
                <path d="M28 0 L50 -15 L45 0 L50 15 Z" fill={fish.fin} stroke="#0f172a" strokeWidth="1.5" />
                <path d="M-8 -12 Q6 -24 22 -10 Z" fill={fish.stripe} />
                <path d="M-4 12 Q8 22 18 10 Z" fill={fish.fin} />
                <ellipse cx="4" cy="0" rx="28" ry="14.5" fill={fish.body} stroke="#0f172a" strokeWidth="1.8" />
                <path d="M-4 -10 Q-2 0 -4 10 M6 -11 Q8 0 6 11 M16 -9 Q18 0 16 9" stroke={fish.stripe} strokeWidth="2.5" fill="none" opacity="0.7" />
                <circle cx="-13" cy="-3" r="3.2" fill="#0f172a" />
                <circle cx="-14" cy="-4" r="1.2" fill="#ffffff" />
                <path d="M-24 2 Q-20 5 -16 3" stroke="#0f172a" strokeWidth="1.8" fill="none" />
              </g>
            </g>

            {phase === "caught" && (
              <g>
                <rect x="190" y="136" width="380" height="94" rx="20" fill="#0f172a" opacity="0.93" stroke="#facc15" strokeWidth="3.5" />
                <text x="380" y="175" textAnchor="middle" fill="#facc15" fontSize="20" fontWeight="900">
                  STRIKE! {rig.catchFishName.toUpperCase()} NAIK!
                </text>
                <text x="380" y="205" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="600">
                  Rangkaian {rig.name} bekerja sempurna!
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-black">
              {phase === "ready" && "Rangkaian siap diuji di air!"}
              {phase === "casting" && "Umpan bekerja di zona target..."}
              {phase === "bite" && (isFloatRig ? "Pelampung menukik! Cepat tarik!" : "Joran bergetar kuat! Cepat tarik!")}
              {phase === "caught" && `Mantap! ${rig.catchFishName} berhasil diangkat!`}
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              {phase === "ready" && "Tekan Lempar Umpan untuk melihat posisi tiap komponen hingga ikan menyambar."}
              {phase === "casting" && `Target ikan (${rig.targetFish.join(", ")}) sedang mendekati umpan.`}
              {phase === "bite" && "Segera tekan TARIK / STRIKE!"}
              {phase === "caught" && "Progres dan medalimu tersimpan otomatis di browser ini."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {phase === "ready" && (
              <button
                type="button"
                onClick={handleCast}
                className="btn-game px-6 py-3 rounded-2xl bg-[#0284c7] hover:bg-[#0369a1] border-[#075985] text-white text-sm font-black cursor-pointer"
              >
                Lempar Umpan!
              </button>
            )}
            {phase === "bite" && (
              <button
                type="button"
                onClick={handleStrike}
                className="btn-game px-6 py-3 rounded-2xl bg-[#ef4444] border-[#991b1b] text-white text-sm font-black cursor-pointer animate-strike-btn shadow-xl"
              >
                TARIK / STRIKE!
              </button>
            )}
            {phase === "caught" && (
              <>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-game inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Uji
                </button>
                {hasNextRig && (
                  <button
                    type="button"
                    onClick={onNextRig}
                    className="btn-game inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-xs font-black cursor-pointer"
                  >
                    Rangkaian Berikutnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBackToMap}
                  className="btn-game px-3.5 py-2.5 rounded-2xl bg-[var(--surface-muted)] border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
                >
                  Kembali ke Peta
                </button>
              </>
            )}
          </div>
        </div>

        {phase === "caught" && (
          <div className="rounded-2xl border-2 border-[var(--success)] bg-[var(--success-bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-[var(--success)]">
                  Ringkasan Pelajaran: {rig.name}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[#f59e0b]">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className="w-4 h-4"
                      fill={n <= earnedStars ? "currentColor" : "none"}
                    />
                  ))}
                </span>
              </div>
              <p className="text-xs text-[var(--fg)] leading-relaxed">{rig.lessonSummary}</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] font-extrabold shrink-0">
              {rig.categoryLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
