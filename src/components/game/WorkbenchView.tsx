"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Info, RotateCcw, AlertCircle } from "lucide-react";
import { COMPONENTS } from "@/data/components";
import {
  calculateStars,
  createEmptySlots,
  getNextEmptySlotIndex,
  getToolboxItems,
  validatePlacement,
} from "@/lib/rig-engine";
import { playClick, playPlaceError, playPlaceOk } from "@/lib/sound";
import { PartIcon } from "@/components/svg/PartIcon";
import { KnotModal } from "@/components/game/KnotModal";
import type { ComponentId, GameMode, RigDefinition } from "@/types/game";

interface WorkbenchViewProps {
  rig: RigDefinition;
  initialMode?: GameMode;
  muted: boolean;
  onBackToMap: () => void;
  onCompleteToWater: (mode: GameMode, mistakes: number, earnedStars: 1 | 2 | 3) => void;
}

type FeedbackState = {
  kind: "info" | "ok" | "error";
  badge: string;
  text: string;
};

export function WorkbenchView({
  rig,
  initialMode = "guided",
  muted,
  onBackToMap,
  onCompleteToWater,
}: WorkbenchViewProps) {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [placed, setPlaced] = useState<(ComponentId | null)[]>(() => createEmptySlots(rig));
  const [mistakes, setMistakes] = useState(0);
  const [selectedPart, setSelectedPart] = useState<ComponentId>(
    rig.slots[0].expectedComponentId
  );
  const [draggedPart, setDraggedPart] = useState<ComponentId | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [knotOpen, setKnotOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>({
    kind: "info",
    badge: "Petunjuk:",
    text: "Ketuk komponen di Kotak Alat (atau seret langsung) untuk memasangnya ke slot nomor 1 di senar.",
  });

  const toolboxItems = useMemo(() => getToolboxItems(rig, mode), [rig, mode]);
  const nextEmptyIdx = getNextEmptySlotIndex(placed);
  const placedCount = placed.filter(Boolean).length;
  const isComplete = placedCount === rig.slots.length;
  const earnedStars = calculateStars(mode, mistakes);

  function resetBoard(nextMode: GameMode) {
    setMode(nextMode);
    setPlaced(createEmptySlots(rig));
    setMistakes(0);
    const items = getToolboxItems(rig, nextMode);
    setSelectedPart(
      nextMode === "guided" ? rig.slots[0].expectedComponentId : items[0]
    );
    setFeedback(
      nextMode === "guided"
        ? {
            kind: "info",
            badge: "Mode Panduan:",
            text: "Slot berikutnya disorot agar mudah diikuti dari atas (ujung joran) ke bawah (kail/umpan).",
          }
        : {
            kind: "info",
            badge: "Mode Mandiri:",
            text: `Tanpa petunjuk slot dan ditambah ${rig.distractorIds.length} komponen pengecoh. Selesaikan tanpa salah untuk 3 bintang!`,
          }
    );
  }

  function handlePlaceAttempt(slotIdx: number, partId: ComponentId) {
    const result = validatePlacement(rig, placed, slotIdx, partId);
    if (result.ok) {
      playPlaceOk(muted);
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = partId;
      setPlaced(nextPlaced);
      if (!result.isComplete && mode === "guided" && result.nextEmptySlotIndex !== -1) {
        setSelectedPart(rig.slots[result.nextEmptySlotIndex].expectedComponentId);
      }
      setFeedback({
        kind: "ok",
        badge: result.isComplete ? "Rangkaian Lengkap!" : "Tepat!",
        text: result.message,
      });
    } else {
      playPlaceError(muted);
      if (result.reason === "wrong-slot" || result.reason === "distractor") {
        setMistakes((prev) => prev + 1);
      }
      setFeedback({
        kind: result.reason === "already-used" || result.reason === "slot-filled" ? "info" : "error",
        badge: result.reason === "already-used" || result.reason === "slot-filled" ? "Info:" : "Belum pas:",
        text: result.message,
      });
    }
  }

  const infoComponent = COMPONENTS[selectedPart] ?? COMPONENTS[rig.slots[0].expectedComponentId];

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 card-shadow">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Peta
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate">
              {rig.name} — {rig.categoryLabel}
            </h2>
            <p className="text-xs text-[var(--fg-muted)] truncate">
              Target: {rig.targetFish.join(", ")} · {rig.spotCondition}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
            role="group"
            aria-label="Pilih mode merakit"
          >
            <button
              type="button"
              onClick={() => {
                playClick(muted);
                resetBoard("guided");
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                mode === "guided"
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              Mode Panduan
            </button>
            <button
              type="button"
              onClick={() => {
                playClick(muted);
                resetBoard("solo");
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                mode === "solo"
                  ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              Mode Mandiri
            </button>
          </div>
          <button
            type="button"
            onClick={() => setKnotOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition"
          >
            <Info className="w-3.5 h-3.5" />
            Info Simpul
          </button>
          <button
            type="button"
            onClick={() => {
              playClick(muted);
              resetBoard(mode);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border px-4 py-2.5 text-xs flex items-start gap-2.5 ${
          feedback.kind === "ok"
            ? "bg-[var(--success-bg)] border-[var(--success)]"
            : feedback.kind === "error"
              ? "bg-[var(--error-bg)] border-[var(--error)]"
              : "bg-[var(--surface)] border-[var(--border)]"
        }`}
      >
        {feedback.kind === "ok" && <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />}
        {feedback.kind === "error" && <AlertCircle className="w-4 h-4 text-[var(--error)] shrink-0 mt-0.5" />}
        {feedback.kind === "info" && <Info className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />}
        <p className="leading-relaxed">
          <strong className="mr-1.5">{feedback.badge}</strong>
          {feedback.text}
        </p>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Workbench Column */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3 card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border)]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold">Meja Rakit Senar</span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold tabular-nums">
                {placedCount} / {rig.slots.length} terpasang
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--fg-muted)] tabular-nums">
                Salah: {mistakes}
              </span>
            </div>
            <span className="text-xs text-[var(--fg-muted)]">
              {mode === "guided"
                ? "Slot tersorot = langkah berikutnya"
                : `${rig.distractorIds.length} pengecoh aktif`}
            </span>
          </div>

          <div className="relative rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 sm:p-4">
            <div className="flex items-center gap-3 mb-2 pl-1">
              <svg viewBox="0 0 180 34" className="w-40 h-8 shrink-0" aria-hidden="true">
                <path d="M4 12 L150 22 L172 23" stroke="#78350f" strokeWidth="5" strokeLinecap="round" fill="none" />
                <path d="M120 20 L172 23" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <circle cx="173" cy="23" r="4" stroke="#64748b" strokeWidth="2" fill="none" />
                <text x="6" y="32" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.72">
                  Ujung Joran
                </text>
              </svg>
              <span className="text-xs text-[var(--fg-muted)]">Urutan atas → bawah</span>
            </div>

            <div className="relative flex flex-col gap-2.5 pl-1 sm:pl-2">
              <div className="pointer-events-none absolute top-0 bottom-0 left-9 sm:left-10 w-0.5 bg-[var(--fg-muted)] opacity-35" />
              {rig.slots.map((slotDef, idx) => {
                const installedId = placed[idx];
                const isNext = mode === "guided" && idx === nextEmptyIdx;
                const isDragTarget = dragOverSlot === idx;

                return (
                  <button
                    key={slotDef.slot}
                    type="button"
                    data-slot-index={idx}
                    onClick={() => handlePlaceAttempt(idx, selectedPart)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(idx);
                    }}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverSlot(null);
                      const droppedId = (e.dataTransfer.getData("text/plain") || draggedPart) as ComponentId;
                      if (droppedId && COMPONENTS[droppedId]) {
                        handlePlaceAttempt(idx, droppedId);
                      }
                    }}
                    className={`relative z-10 w-full text-left flex items-center gap-3 p-2.5 rounded-xl border transition cursor-pointer ${
                      isDragTarget ? "slot-drag-over" : ""
                    } ${
                      installedId
                        ? "bg-[var(--surface)] border-[var(--success)]"
                        : isNext
                          ? "bg-[var(--surface)] border-[var(--primary)] animate-slot-hint"
                          : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        installedId
                          ? "bg-[var(--bg)] border border-[var(--border)]"
                          : `border-2 border-dashed bg-[var(--bg)] text-sm font-bold ${
                              isNext
                                ? "border-[var(--primary)] text-[var(--primary)]"
                                : "border-[var(--border-strong)] text-[var(--fg-muted)]"
                            }`
                      }`}
                    >
                      {installedId ? <PartIcon id={installedId} size={36} /> : slotDef.slot}
                    </div>

                    <div className="min-w-0 flex-1">
                      {installedId ? (
                        <>
                          <p className="text-xs font-bold flex items-center gap-1.5">
                            {COMPONENTS[installedId].name}
                            <span className="text-[var(--success)]">✓</span>
                          </p>
                          <p className="text-xs text-[var(--fg-muted)] truncate">
                            {COMPONENTS[installedId].role}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs font-semibold">{slotDef.label}</p>
                          <p className="text-xs text-[var(--fg-muted)]">
                            {mode === "guided"
                              ? isNext
                                ? `Pasang: ${slotDef.hint}`
                                : slotDef.hint
                              : "Ketuk komponen lalu ketuk slot ini"}
                          </p>
                        </>
                      )}
                    </div>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                        installedId
                          ? "bg-[var(--success-bg)] text-[var(--success)]"
                          : "bg-[var(--surface-muted)] text-[var(--fg-muted)]"
                      }`}
                    >
                      {installedId ? "Pas" : "Kosong"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-[var(--fg-muted)]">
              Potensi bintang: <strong className="text-[var(--warning)]">{"★".repeat(earnedStars)}</strong>
              <span className="opacity-35">{"★".repeat(3 - earnedStars)}</span>
            </span>
            <button
              type="button"
              disabled={!isComplete}
              onClick={() => onCompleteToWater(mode, mistakes, earnedStars)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                isComplete
                  ? "bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)] cursor-pointer"
                  : "bg-[var(--primary)] text-[var(--primary-fg)] opacity-40 cursor-not-allowed"
              }`}
            >
              Uji Lempar ke Air
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toolbox & Info Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3 card-shadow">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <h3 className="text-sm font-bold">Kotak Alat Pancing</h3>
              <span className="text-xs text-[var(--fg-muted)]">Ketuk atau seret</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {toolboxItems.map((id) => {
                const comp = COMPONENTS[id];
                const isPlaced = placed.includes(id);
                const isSelected = selectedPart === id && !isPlaced;
                return (
                  <button
                    key={id}
                    type="button"
                    draggable={!isPlaced}
                    onDragStart={(e) => {
                      setDraggedPart(id);
                      setSelectedPart(id);
                      e.dataTransfer.setData("text/plain", id);
                    }}
                    onClick={() => {
                      if (isPlaced) return;
                      playClick(muted);
                      setSelectedPart(id);
                      setFeedback({
                        kind: "info",
                        badge: "Dipilih:",
                        text: `${comp.name} siap dipasang. Ketuk slot tujuan di meja rakit.`,
                      });
                    }}
                    className={`text-left p-2.5 rounded-xl border transition flex items-center gap-2.5 ${
                      isPlaced
                        ? "bg-[var(--bg)] border-[var(--border)] opacity-40 cursor-default"
                        : isSelected
                          ? "bg-[var(--surface-muted)] border-[var(--primary)] ring-1 ring-[var(--primary)] cursor-grab"
                          : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--primary)] cursor-grab"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      <PartIcon id={id} size={30} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{comp.shortName}</p>
                      <p className="text-xs text-[var(--fg-muted)] truncate">
                        {isPlaced ? "Terpasang" : comp.role}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5 card-shadow">
            <p className="text-xs font-bold text-[var(--primary)]">Kartu Fungsi Komponen</p>
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <PartIcon id={infoComponent.id} size={40} />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-bold">{infoComponent.name}</p>
                <p className="text-xs text-[var(--fg-muted)] italic">{infoComponent.englishName}</p>
                <p className="text-xs text-[var(--fg)] leading-relaxed">{infoComponent.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <KnotModal
        open={knotOpen}
        rigName={rig.name}
        knotIds={rig.knotIds}
        onClose={() => setKnotOpen(false)}
      />
    </div>
  );
}
