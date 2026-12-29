import type { StepResult } from "@/types/game";

export type KnotFailureMode = "none" | "slip" | "burn-snap" | "loose";

export interface KnotTestEvaluation {
  integrityPct: number;
  holdsLoad: boolean;
  maxHoldKg: number;
  targetLoadKg: number;
  failureMode: KnotFailureMode;
  diagnosisTitle: string;
  diagnosisReason: string;
}

/**
 * Evaluates whether a freshly tied knot survives a real-world Jeremy Wade load test
 * before awarding a final medal.
 *
 * Critical step indexes in our 5-step sequence:
 *  - 0: Thread / Prep
 *  - 1: Wind / Twist / Weave (holding power)
 *  - 2: Tuck / Half-Hitch Lock (anti-slip lock)
 *  - 3: Wet & Cinch (lubrication / seating)
 *  - 4: Snip / Trim (safe tag end)
 */
export function evaluateKnotIntegrity(
  results: StepResult[],
  targetLoadKg: number,
  assistedFlags: boolean[] = []
): KnotTestEvaluation {
  const safeTarget = Math.max(1, targetLoadKg);
  if (results.length === 0) {
    return {
      integrityPct: 40,
      holdsLoad: false,
      maxHoldKg: Number((safeTarget * 0.5).toFixed(1)),
      targetLoadKg: safeTarget,
      failureMode: "loose",
      diagnosisTitle: "Simpul Belum Jadi!",
      diagnosisReason:
        "Langkah belum lengkap. Ulangi dari awal agar semua lilitan & pengunci terpasang rapi.",
    };
  }

  const avg =
    results.reduce((sum, r) => sum + r.score, 0) / Math.max(1, results.length);

  const windWeak =
    Boolean(assistedFlags[1]) || (results[1] !== undefined && results[1].score <= 60);
  const tuckWeak =
    Boolean(assistedFlags[2]) || (results[2] !== undefined && results[2].score <= 60);
  const cinchWeak =
    Boolean(assistedFlags[3]) || (results[3] !== undefined && results[3].score <= 60);
  const snipWeak =
    Boolean(assistedFlags[4]) || (results[4] !== undefined && results[4].score <= 60);

  let integrityPct = Math.round(avg);
  if (windWeak) integrityPct -= 14;
  if (tuckWeak) integrityPct -= 16;
  if (cinchWeak) integrityPct -= 18;
  if (snipWeak) integrityPct -= 6;
  integrityPct = Math.max(20, Math.min(100, integrityPct));

  // If no critical step (wind, tuck, wet-cinch) was skipped/failed and score >= 65, it holds!
  const holdsLoad = integrityPct >= 65 && !cinchWeak && !tuckWeak && !windWeak;

  if (holdsLoad) {
    const capacityRatio = 1.05 + ((integrityPct - 65) / 35) * 0.42;
    return {
      integrityPct,
      holdsLoad: true,
      maxHoldKg: Number((safeTarget * capacityRatio).toFixed(1)),
      targetLoadKg: safeTarget,
      failureMode: "none",
      diagnosisTitle: "SIMPUL KUAT! Lolos Uji Tarik ✓",
      diagnosisReason:
        integrityPct >= 92
          ? "Lilitan rapi, basah sempurna, dan kunci rapat — siap menahan hentakan ikan besar!"
          : "Simpul terkunci aman dan mampu menahan beban target tanpa melorot.",
    };
  }

  // Pick the most realistic Jeremy Wade failure diagnosis
  if (cinchWeak) {
    const ratio = 0.56 + ((integrityPct - 20) / 80) * 0.24;
    return {
      integrityPct,
      holdsLoad: false,
      maxHoldKg: Number((safeTarget * Math.min(0.84, ratio)).toFixed(1)),
      targetLoadKg: safeTarget,
      failureMode: "burn-snap",
      diagnosisTitle: "Senar Terbakar Gesekan & Putus!",
      diagnosisReason:
        "Langkah Basahi & Tarik Rapat kurang sempurna / terlewati. Menarik kering bikin senar panas dan melemah drastis saat kena beban.",
    };
  }

  if (tuckWeak) {
    const ratio = 0.58 + ((integrityPct - 20) / 80) * 0.24;
    return {
      integrityPct,
      holdsLoad: false,
      maxHoldKg: Number((safeTarget * Math.min(0.84, ratio)).toFixed(1)),
      targetLoadKg: safeTarget,
      failureMode: "slip",
      diagnosisTitle: "Simpul Melorot Saat Ditarik!",
      diagnosisReason:
        "Bagian pengunci (selipan celah / half hitch) belum terkunci rapi, sehingga ujung senar tertarik keluar ketika ikan menyentak.",
    };
  }

  const ratio = 0.6 + ((integrityPct - 20) / 80) * 0.22;
  return {
    integrityPct,
    holdsLoad: false,
    maxHoldKg: Number((safeTarget * Math.min(0.84, ratio)).toFixed(1)),
    targetLoadKg: safeTarget,
    failureMode: windWeak ? "slip" : "loose",
    diagnosisTitle: windWeak ? "Lilitan Kurang Gigit & Melorot!" : "Dudukan Simpul Masih Kendor!",
    diagnosisReason: windWeak
      ? "Putaran/anyaman kurang rapat atau dilewati, sehingga daya cengkeram simpul tidak cukup menahan target beban."
      : "Beberapa langkah masih kurang rapi. Ulangi perlahan agar tiap lilitan duduk pas dan simpul aman di mulut ikan.",
  };
}
