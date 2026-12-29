"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, ArrowRight } from "lucide-react";
import type { KnotTestEvaluation } from "@/lib/knot-strength";
import { playPlaceError, playPlaceOk, playWindTick } from "@/lib/sound";
import type { KnotDefinition } from "@/types/game";

interface KnotLoadTestOverlayProps {
  knot: KnotDefinition;
  evaluation: KnotTestEvaluation;
  muted: boolean;
  onPass: () => void;
  onRetry: () => void;
  onContinueAnyway: () => void;
}

/**
 * Interactive Jeremy Wade "Uji Tarik Simpul" Load Test:
 * Hold button or Spacebar to pull against a spring scale until the knot either
 * holds the target fish load or snaps/slips with an authentic diagnosis.
 */
export function KnotLoadTestOverlay({
  knot,
  evaluation,
  muted,
  onPass,
  onRetry,
  onContinueAnyway,
}: KnotLoadTestOverlayProps) {
  const [loadKg, setLoadKg] = useState(0);
  const [holding, setHolding] = useState(false);
  const [outcome, setOutcome] = useState<"testing" | "pass" | "fail">("testing");

  const holdingRef = useRef(false);
  const loadRef = useRef(0);
  const outcomeRef = useRef<"testing" | "pass" | "fail">("testing");
  const lastTickRef = useRef(0);

  const stopPointKg = evaluation.holdsLoad
    ? evaluation.targetLoadKg
    : Math.max(0.8, Math.min(evaluation.targetLoadKg - 0.3, evaluation.maxHoldKg));

  useEffect(() => {
    let rafId = 0;
    const stepPerFrame = evaluation.targetLoadKg / 78; // ~1.3s smooth pull
    const tick = () => {
      if (holdingRef.current && outcomeRef.current === "testing") {
        loadRef.current = Math.min(stopPointKg, loadRef.current + stepPerFrame);
        setLoadKg(Number(loadRef.current.toFixed(1)));

        const bucket = Math.floor((loadRef.current / Math.max(1, evaluation.targetLoadKg)) * 7);
        if (bucket > lastTickRef.current) {
          lastTickRef.current = bucket;
          playWindTick(muted, bucket);
        }

        if (loadRef.current >= stopPointKg - 0.01) {
          holdingRef.current = false;
          setHolding(false);
          if (evaluation.holdsLoad) {
            outcomeRef.current = "pass";
            setOutcome("pass");
            playPlaceOk(muted);
          } else {
            outcomeRef.current = "fail";
            setOutcome("fail");
            playPlaceError(muted);
          }
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [evaluation, muted, stopPointKg]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && outcomeRef.current === "testing") {
        e.preventDefault();
        holdingRef.current = true;
        setHolding(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        holdingRef.current = false;
        setHolding(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const pct = Math.min(100, (loadKg / Math.max(1, evaluation.targetLoadKg)) * 100);
  const vibrationX =
    holding && outcome === "testing" ? Math.sin(loadKg * 19) * (1.2 + pct * 0.04) : 0;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div className="animate-menu-in w-full max-w-lg rounded-3xl border-4 border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="text-center space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#e0f2fe] text-[#0369a1] text-[11px] font-black uppercase tracking-wide">
            Uji Tarik Simpul &bull; Target {evaluation.targetLoadKg.toFixed(1)} kg
          </span>
          <h3 className="text-xl sm:text-2xl font-black">{knot.name}</h3>
          <p className="text-xs text-[#5a6c79] font-semibold">
            &ldquo;Kalau simpul mau putus, biar putus di tanganmu saat dites — bukan di mulut ikan.&rdquo;
          </p>
        </div>

        {/* Live Stretching Knot Visualization */}
        <div className="rounded-2xl bg-[#f4ead8] border-2 border-[#e5d3b3] p-3">
          <svg viewBox="0 0 420 110" className="w-full h-auto block" role="img" aria-label="Visualisasi uji tarik simpul">
            {/* Left tension anchor */}
            <circle cx="38" cy="55" r="14" fill="#1e293b" stroke="#cbd5e1" strokeWidth="3" />
            <g transform={`translate(${vibrationX.toFixed(2)}, 0)`}>
              {/* Left taut line */}
              <line
                x1="52"
                y1="55"
                x2={outcome === "fail" ? "165" : "190"}
                y2={outcome === "fail" ? "44" : "55"}
                stroke="#0284c7"
                strokeWidth={Math.max(4, 7.5 - pct * 0.025)}
                strokeLinecap="round"
              />
              {/* Right taut line */}
              <line
                x1={outcome === "fail" ? "258" : "230"}
                y1={outcome === "fail" ? "66" : "55"}
                x2={352 + pct * 0.16}
                y2="55"
                stroke="#0284c7"
                strokeWidth={Math.max(4, 7.5 - pct * 0.025)}
                strokeLinecap="round"
              />
              {/* Knot core */}
              {outcome === "fail" ? (
                <g>
                  <path d="M180 34 L196 50 M196 34 L180 50" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
                  <path d="M224 60 L242 74 M242 60 L224 74" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
                </g>
              ) : (
                <rect
                  x={186 - pct * 0.05}
                  y={42 + pct * 0.03}
                  width={48 + pct * 0.1}
                  height={26 - pct * 0.06}
                  rx="13"
                  fill={outcome === "pass" ? "#16a34a" : pct > 70 ? "#f59e0b" : "#0284c7"}
                  stroke="#ffffff"
                  strokeWidth="3"
                />
              )}
            </g>
            {/* Spring scale gauge on right */}
            <rect x="358" y="29" width="48" height="52" rx="12" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
            <text x="382" y="54" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="900" className="tabular-nums">
              {loadKg.toFixed(1)}
            </text>
            <text x="382" y="70" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
              kg
            </text>
          </svg>

          {/* Horizontal load bar */}
          <div className="mt-2 h-4 rounded-full bg-white border border-[#c9ae80] overflow-hidden">
            <div
              className={`h-full transition-[width] duration-75 ${
                outcome === "fail"
                  ? "bg-[#dc2626]"
                  : outcome === "pass"
                    ? "bg-[#16a34a]"
                    : pct > 75
                      ? "bg-[#f59e0b]"
                      : "bg-[#0284c7]"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#5a6c79] tabular-nums">
            <span>0.0 kg</span>
            <span>Kekuatan Simpul: {evaluation.integrityPct}%</span>
            <span>{evaluation.targetLoadKg.toFixed(1)} kg</span>
          </div>
        </div>

        {/* Interactive hold trigger OR result diagnosis */}
        {outcome === "testing" && (
          <button
            type="button"
            onPointerDown={() => {
              holdingRef.current = true;
              setHolding(true);
            }}
            onPointerUp={() => {
              holdingRef.current = false;
              setHolding(false);
            }}
            onPointerLeave={() => {
              holdingRef.current = false;
              setHolding(false);
            }}
            className={`btn-game w-full py-3.5 rounded-2xl text-white text-sm font-black shadow-xl cursor-pointer ${
              holding
                ? "bg-[#d97706] border-[#92400e] scale-[0.99]"
                : "bg-[#0284c7] border-[#075985]"
            }`}
          >
            {holding
              ? `Menarik... ${loadKg.toFixed(1)} / ${evaluation.targetLoadKg.toFixed(1)} kg`
              : "TAHAN UNTUK TARIK UJI BEBAN (atau Spasi)"}
          </button>
        )}

        {outcome === "pass" && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#f0fdf4] border-2 border-[#86efac] p-3.5 flex items-start gap-2.5 text-xs text-[#166534]">
              <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-sm">{evaluation.diagnosisTitle}</p>
                <p className="mt-0.5 leading-relaxed">
                  {evaluation.diagnosisReason} (Daya tahan maks: ±{evaluation.maxHoldKg.toFixed(1)} kg)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onPass}
              className="btn-game w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-sm font-black cursor-pointer"
            >
              Ambil Medali!
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {outcome === "fail" && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#fef2f2] border-2 border-[#fca5a5] p-3.5 flex items-start gap-2.5 text-xs text-[#991b1b]">
              <AlertTriangle className="w-5 h-5 text-[#dc2626] shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-sm">
                  {evaluation.diagnosisTitle} (Putus di {loadKg.toFixed(1)} kg)
                </p>
                <p className="mt-0.5 leading-relaxed">{evaluation.diagnosisReason}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRetry}
                className="btn-game flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-[#f59e0b] border-[#b45309] text-[#281a0f] text-xs font-black cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi &amp; Perbaiki
              </button>
              <button
                type="button"
                onClick={onContinueAnyway}
                className="btn-game px-4 py-2.5 rounded-2xl bg-[#f4ead8] border-[#c9ae80] text-[#1c2b36] text-xs font-extrabold cursor-pointer"
              >
                Lanjut (Perunggu)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
