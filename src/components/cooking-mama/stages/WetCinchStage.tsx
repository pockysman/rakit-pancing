"use client";

import { useState } from "react";
import { ArrowRight, Droplets, Lock } from "lucide-react";
import { evaluateTensionZone } from "@/lib/gesture-engine";
import { playPlaceError, playPlaceOk, playWaterDrop } from "@/lib/sound";
import type { CraftStep } from "@/types/game";
import { AnchorHardwareArt, CalloutPill, VIEW_H, VIEW_W, getAnchorLabel } from "./shared";

interface WetCinchStageProps {
  step: CraftStep;
  muted: boolean;
  disabled?: boolean;
  onComplete: (outcome: { mistakes: number; zone?: "good" | "perfect" }) => void;
  onMistake: (msg: string) => void;
}

export function WetCinchStage({
  step,
  muted,
  disabled = false,
  onComplete,
  onMistake,
}: WetCinchStageProps) {
  const [wetDrops, setWetDrops] = useState(0);
  const [tension, setTension] = useState(14);
  const [mistakes, setMistakes] = useState(0);
  const [warn, setWarn] = useState<string | null>(null);

  const tensionZone = evaluateTensionZone(tension);
  const ctx = step.visualContext ?? "hook-eye";
  const anchorLabel = getAnchorLabel(ctx);

  function clearSelection() {
    if (typeof window !== "undefined") {
      window.getSelection()?.removeAllRanges();
    }
  }

  function handleWet() {
    clearSelection();
    if (disabled || wetDrops >= 2) return;
    playWaterDrop(muted);
    setWetDrops((p) => p + 1);
  }

  function handleNudgeTighter() {
    clearSelection();
    if (disabled || wetDrops < 2) return;
    setTension((prev) => {
      const next = prev >= 80 ? 80 : Math.min(82, prev + 10);
      return next;
    });
    setWarn(null);
  }

  function handleLock() {
    clearSelection();
    if (disabled || wetDrops < 2) return;
    if (tensionZone === "perfect") {
      setWarn(null);
      playPlaceOk(muted);
      onComplete({ mistakes, zone: "perfect" });
    } else if (tensionZone === "good") {
      setWarn(null);
      playPlaceOk(muted);
      onComplete({ mistakes, zone: "good" });
    } else if (tensionZone === "too-tight") {
      setTension(24);
      setMistakes((m) => m + 1);
      setWarn("Terlalu kencang! Jangan sampai zona merah — coba tarik lagi ke Zona Hijau.");
      playPlaceError(muted);
      onMistake("Tarikan terlalu kencang, senar bisa putus!");
    } else {
      setMistakes((m) => m + 1);
      setWarn("Masih kendor — geser atau ketuk Tarik Pelan ke Zona Hijau (72–88%) lalu Kunci!");
      playPlaceError(muted);
      onMistake("Simpul masih kendor, tarik sedikit lagi sampai Zona Hijau!");
    }
  }

  // Knot coils visibly slide snug toward the hook eye as tension rises
  const knotX = 290 - tension * 0.88;
  const knotScaleX = 1.25 - tension * 0.0052;
  const knotScaleY = 1.15 - tension * 0.0028;

  return (
    <div className="space-y-3 select-none">
      <div className="relative rounded-2xl border-4 border-[#d6b384] bg-[#fff5e4] overflow-hidden card-shadow select-none">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={step.title}
        >
          <image
            href="/assets/workbench-desk.jpg"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid slice"
          />

          <g transform="translate(14, 14)">
            <rect
              x="0"
              y="0"
              width="216"
              height="30"
              rx="15"
              fill="#fffaf0"
              fillOpacity="0.95"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            <text x="14" y="20" fill="#0369a1" fontSize="12" fontWeight="800">
              {wetDrops < 2 ? "1. Basahi Simpul Dulu" : "2. Tarik Pas di Zona Hijau"}
            </text>
          </g>

          {/* Shaded main line */}
          <line x1="112" y1="173" x2="548" y2="173" stroke="#0c4a6e" strokeWidth="10" opacity="0.24" />
          <line x1="112" y1="170" x2="548" y2="170" stroke="#0284c7" strokeWidth="7" />

          {/* Real left-side anchor hardware */}
          <AnchorHardwareArt context={ctx} anchorX={100} anchorY={170} />

          {/* Live tightening 3D knot sliding snugly toward the hook eye */}
          <g transform={`translate(${knotX}, 170) scale(${knotScaleX}, ${knotScaleY})`}>
            <path
              d="M-68 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0"
              stroke={wetDrops >= 2 ? "#0284c7" : "#f59e0b"}
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M-68 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0 c11-28 19 28 28 0"
              stroke="#e0f2fe"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* Splash ripples */}
          {wetDrops >= 1 && (
            <g>
              <circle cx={knotX - 24} cy="130" r="14" fill="none" stroke="#0ea5e9" strokeWidth="4" className="animate-ripple" />
              <circle cx={knotX + 26} cy="136" r="10" fill="none" stroke="#38bdf8" strokeWidth="3.5" className="animate-ripple" />
            </g>
          )}

          {/* Clickable droplet right above the knot */}
          {wetDrops < 2 && (
            <g onClick={handleWet} className="cursor-pointer">
              <circle cx={knotX} cy="96" r="34" fill="#0ea5e9" opacity="0.2" className="animate-ripple" />
              <path
                d={`M${knotX} 64 C${knotX - 20} 92 ${knotX - 24} 108 ${knotX - 24} 116 A24 24 0 0 0 ${knotX + 24} 116 C${knotX + 24} 108 ${knotX + 20} 92 ${knotX} 64 Z`}
                fill="#0ea5e9"
                stroke="#ffffff"
                strokeWidth="4"
              />
              <text x={knotX} y="120" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
                {wetDrops}/2
              </text>
            </g>
          )}

          {/* Clear Educational Callouts */}
          <CalloutPill x={84} y={248} text={`← Tahan ${anchorLabel}`} bg="#1e293b" border="#cbd5e1" />
          <CalloutPill x={474} y={214} text="Tarik Senar Utama →" bg="#0284c7" border="#e0f2fe" />
          {wetDrops < 2 ? (
            <CalloutPill
              x={420}
              y={88}
              text="Air = pelumas biar tidak panas!"
              bg="#0369a1"
              border="#bae6fd"
            />
          ) : (
            <CalloutPill
              x={knotX}
              y={114}
              text={tensionZone === "perfect" ? "Simpul Rapat & Aman!" : "Simpul Mengencang..."}
              bg={tensionZone === "perfect" ? "#15803d" : "#0369a1"}
              border="#ffffff"
            />
          )}

          {/* Bottom label pill */}
          <rect x="130" y="278" width="340" height="38" rx="19" fill="#fffaf0" fillOpacity="0.95" stroke="#cbd5e1" strokeWidth="2" />
          <text x="300" y="302" textAnchor="middle" fill="#0f172a" fontSize="13.5" fontWeight="800">
            {wetDrops < 2
              ? `Ketuk tetes air di atas / tombol bawah (${wetDrops}/2)`
              : `Kekencangan Simpul: ${tension}% ${tensionZone === "perfect" ? "— PAS!" : ""}`}
          </text>
        </svg>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 space-y-3 card-shadow select-none">
        {wetDrops < 2 ? (
          <button
            type="button"
            disabled={disabled}
            onClick={handleWet}
            className="btn-game w-full py-3.5 rounded-2xl bg-[#0ea5e9] hover:bg-[#0284c7] border-[#0369a1] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Droplets className="w-5 h-5" />
            Basahi Simpul ({wetDrops}/2)
          </button>
        ) : (
          <div className="space-y-3">
            <div className="relative h-7 rounded-full bg-[var(--surface-muted)] border-2 border-[var(--border)] overflow-hidden">
              <div className="absolute top-0 bottom-0 left-[60%] w-[35%] bg-[#fde047]/65" />
              <div className="absolute top-0 bottom-0 left-[72%] w-[16%] bg-[#16a34a]" />
              <div className="absolute top-0 bottom-0 left-[95%] w-[5%] bg-[#ef4444]" />
              <div
                className="absolute top-0 bottom-0 w-2.5 bg-[#0f172a] border border-white rounded-full transition-all duration-75"
                style={{ left: `calc(${tension}% - 5px)` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--fg-muted)]">
              <span>Kendor</span>
              <span className="text-[var(--success)]">Zona Hijau (72–88%)</span>
              <span className="text-[var(--error)]">Putus!</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={tension}
              onPointerDown={clearSelection}
              onChange={(e) => {
                clearSelection();
                setTension(Number(e.target.value));
              }}
              aria-label="Kekencangan tarik simpul"
              className="w-full accent-[var(--primary)] cursor-pointer h-3 select-none"
            />
            {warn && <p className="text-xs font-bold text-[var(--error)]">{warn}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={disabled}
                onClick={handleNudgeTighter}
                className="btn-game w-full py-3 rounded-2xl bg-[#f59e0b] hover:bg-[#d97706] border-[#b45309] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Tarik Pelan (+10%)
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={handleLock}
                className={`btn-game w-full py-3 rounded-2xl text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer ${
                  tensionZone === "perfect"
                    ? "bg-[#16a34a] border-[#15803d]"
                    : "bg-[#0284c7] border-[#075985]"
                }`}
              >
                <Lock className="w-4 h-4" />
                Kunci Simpul ({tension}%)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
