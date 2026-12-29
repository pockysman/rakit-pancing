"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Home,
  Menu,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { COMPONENTS } from "@/data/components";
import { KNOTS } from "@/data/knots";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/data/rigs";
import {
  calculateStars,
  createEmptySlots,
  getEarnedBadges,
  getNextEmptySlotIndex,
  getToolboxItems,
  validatePlacement,
} from "@/lib/rig-engine";
import {
  playClick,
  playCloseModal,
  playHelpChime,
  playOpenMenu,
  playPlaceError,
  playPlaceOk,
  playSelectKnot,
  playStartGame,
} from "@/lib/sound";
import { PartIcon } from "@/components/svg/PartIcon";
import { WaterSimulation } from "@/components/water-sim/WaterSimulation";
import type {
  ComponentId,
  GameMode,
  GameProgress,
  KnotId,
  RigDefinition,
} from "@/types/game";

interface RigBuilderScreenProps {
  rigs: RigDefinition[];
  activeRigId: string;
  progress: GameProgress;
  muted: boolean;
  onSelectRig: (rigId: string) => void;
  onCompleteRig: (rigId: string, mode: GameMode, mistakes: number) => void;
  onBackToMenu: () => void;
  onOpenKnot: (knotId: KnotId) => void;
  onToggleMute: () => void;
  onResetAll: () => void;
}

export function RigBuilderScreen({
  rigs,
  activeRigId,
  progress,
  muted,
  onSelectRig,
  onCompleteRig,
  onBackToMenu,
  onOpenKnot,
  onToggleMute,
  onResetAll,
}: RigBuilderScreenProps) {
  const activeRig = rigs.find((r) => r.id === activeRigId) ?? rigs[0];
  const activeIdx = rigs.findIndex((r) => r.id === activeRig.id);
  const nextRig =
    activeIdx >= 0 && activeIdx < rigs.length - 1 ? rigs[activeIdx + 1] : null;

  const [mode, setMode] = useState<GameMode>("guided");
  const [placed, setPlaced] = useState<(ComponentId | null)[]>(() =>
    createEmptySlots(activeRig)
  );
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [phase, setPhase] = useState<"build" | "sim">("build");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dragPart, setDragPart] = useState<ComponentId | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const toolboxItems = useMemo(
    () => getToolboxItems(activeRig, mode),
    [activeRig, mode]
  );
  const isComplete = placed.every((item) => item !== null);
  const badges = useMemo(() => getEarnedBadges(progress, rigs), [progress, rigs]);
  const totalRigStars = useMemo(
    () =>
      rigs.reduce((sum, r) => sum + (progress.rigs[r.id]?.bestStars ?? 0), 0),
    [rigs, progress.rigs]
  );

  function resetCurrentRig(targetRig: RigDefinition = activeRig, nextMode: GameMode = mode) {
    setPlaced(createEmptySlots(targetRig));
    setSelectedSlot(0);
    setMistakes(0);
    setFeedback(null);
    setPhase("build");
    setMode(nextMode);
  }

  function handleSwitchRig(rigId: string) {
    const next = rigs.find((r) => r.id === rigId);
    if (!next) return;
    playSelectKnot(muted);
    setDrawerOpen(false);
    onSelectRig(next.id);
    resetCurrentRig(next, mode);
  }

  function handleToggleMode(nextMode: GameMode) {
    if (nextMode === mode) return;
    playClick(muted);
    resetCurrentRig(activeRig, nextMode);
  }

  function attemptPlace(slotIndex: number, partId: ComponentId) {
    if (phase !== "build") return;
    const res = validatePlacement(activeRig, placed, slotIndex, partId);
    if (res.ok) {
      playPlaceOk(muted);
      const nextPlaced = [...placed];
      nextPlaced[slotIndex] = partId;
      setPlaced(nextPlaced);
      setFeedback({ ok: true, message: res.message });
      if (res.nextEmptySlotIndex >= 0) {
        setSelectedSlot(res.nextEmptySlotIndex);
      }
      if (res.isComplete) {
        onCompleteRig(activeRig.id, mode, mistakes);
      }
    } else {
      playPlaceError(muted);
      setMistakes((m) => m + 1);
      setFeedback({ ok: false, message: res.message });
    }
  }

  function handleCardClick(partId: ComponentId) {
    const targetIdx =
      placed[selectedSlot] === null
        ? selectedSlot
        : getNextEmptySlotIndex(placed);
    if (targetIdx === -1) return;
    attemptPlace(targetIdx, partId);
  }

  function handleLaunchSim() {
    playStartGame(muted);
    setPhase("sim");
  }

  const earnedStars = calculateStars(mode, mistakes);

  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden select-none bg-[#d8b88a]">
      {/* Full-bleed wooden crafting desk */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/workbench-desk.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />

      {/* TOP-LEFT FLOATING HUD */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30 flex flex-wrap items-center gap-2 max-w-[calc(100vw-160px)]">
        <button
          type="button"
          onClick={onBackToMenu}
          aria-label="Kembali ke Menu Utama"
          title="Menu Utama"
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 backdrop-blur-md border-[#d6b384] text-[#3a2516] flex items-center justify-center shadow-lg cursor-pointer shrink-0"
        >
          <Home className="w-4 h-4 text-[#b45309]" />
        </button>

        <button
          type="button"
          onClick={() => {
            playOpenMenu(muted);
            setInfoOpen(false);
            setDrawerOpen(true);
          }}
          className="btn-game inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#fffaf0]/95 backdrop-blur-md border-[#d6b384] text-[#1c2b36] text-xs sm:text-sm font-black shadow-lg cursor-pointer"
        >
          <Menu className="w-4 h-4 text-[#0f9d8a] shrink-0" />
          <span className="truncate max-w-[140px] sm:max-w-[200px]">
            {activeRig.name}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-[#5a6c79] shrink-0" />
        </button>

        {phase === "build" && (
          <div className="hidden sm:inline-flex items-center rounded-2xl bg-[#0f172a]/75 backdrop-blur-md border border-white/20 p-1 shadow-lg">
            <button
              type="button"
              onClick={() => handleToggleMode("guided")}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black transition cursor-pointer ${
                mode === "guided"
                  ? "bg-[#fbbf24] text-[#281a0f]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Panduan
            </button>
            <button
              type="button"
              onClick={() => handleToggleMode("solo")}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black transition cursor-pointer ${
                mode === "solo"
                  ? "bg-[#0ea5e9] text-white"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Mandiri ★3
            </button>
          </div>
        )}
      </div>

      {/* TOP-RIGHT HUD */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (infoOpen) {
              playCloseModal(muted);
            } else {
              playHelpChime(muted);
            }
            setDrawerOpen(false);
            setInfoOpen((o) => !o);
          }}
          aria-label="Info rangkaian"
          title="Tentang rangkaian ini"
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#0f9d8a] flex items-center justify-center shadow-lg cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            playClick(muted);
            resetCurrentRig();
          }}
          aria-label="Ulangi rangkaian"
          title="Ulangi susunan"
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#1c2b36] flex items-center justify-center shadow-lg cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
          className="btn-game w-10 h-10 rounded-2xl bg-[#fffaf0]/95 border-[#d6b384] text-[#1c2b36] flex items-center justify-center shadow-lg cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#64748b]" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* MAIN CONTENT */}
      {phase === "sim" ? (
        <div className="relative z-10 w-full h-full flex items-center justify-center pt-16 pb-4 px-3 sm:px-6">
          <div className="w-full max-w-4xl max-h-full overflow-y-auto rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0]/96 p-3 sm:p-4 shadow-2xl">
            <WaterSimulation
              rig={activeRig}
              earnedStars={earnedStars}
              muted={muted}
              hasNextRig={Boolean(nextRig)}
              onBackToWorkbench={() => {
                playClick(muted);
                setPhase("build");
              }}
              onNextRig={() => {
                if (nextRig) handleSwitchRig(nextRig.id);
              }}
              onBackToMap={() => {
                playOpenMenu(muted);
                setDrawerOpen(true);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full h-full pt-16 pb-4 px-3 sm:px-6 flex items-center justify-center">
          <div className="w-full max-w-5xl h-full max-h-[680px] grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] gap-3 sm:gap-4 min-h-0">
            {/* LEFT PANEL: VERTICAL RIGGING MAT */}
            <div className="flex flex-col rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0]/95 backdrop-blur-md shadow-2xl p-3.5 sm:p-4 min-h-0 overflow-y-auto">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#e5d3b3]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ccfbf1] text-[#0f766e] font-black uppercase">
                      {activeRig.categoryLabel}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f4ead8] text-[#3a2516] font-extrabold">
                      {activeRig.difficulty}
                    </span>
                    <span className="text-[10px] font-bold text-[#5a6c79]">
                      Target: {activeRig.targetFish.join(", ")}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-[#1c2b36] leading-tight mt-0.5">
                    {activeRig.name}
                  </h2>
                </div>
                <span className="text-xs font-black text-[#0284c7] tabular-nums shrink-0">
                  {placed.filter(Boolean).length}/{activeRig.slots.length}
                </span>
              </div>

              {/* Vertical Line + Slots */}
              <div className="relative flex-1 py-3 flex flex-col justify-center gap-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[34px] sm:left-[40px] top-4 bottom-4 w-1 bg-[#0284c7]/45 rounded-full"
                />

                {activeRig.slots.map((slot, idx) => {
                  const placedId = placed[idx];
                  const comp = placedId ? COMPONENTS[placedId] : null;
                  const isActive = !isComplete && selectedSlot === idx && !placedId;
                  const isDragOver = dragOverSlot === idx;
                  return (
                    <button
                      key={slot.slot}
                      type="button"
                      onClick={() => {
                        if (!placedId) {
                          playClick(muted);
                          setSelectedSlot(idx);
                        }
                      }}
                      onDragOver={(e) => {
                        if (!placedId) {
                          e.preventDefault();
                          setDragOverSlot(idx);
                        }
                      }}
                      onDragLeave={() => setDragOverSlot(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverSlot(null);
                        if (dragPart) {
                          attemptPlace(idx, dragPart);
                          setDragPart(null);
                        }
                      }}
                      className={`relative z-10 w-full flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                        placedId
                          ? "bg-[#f0fdf4] border-[#86efac]"
                          : isDragOver
                            ? "bg-[#e0f2fe] border-[#0284c7] border-dashed scale-[1.01]"
                            : isActive
                              ? "bg-[#fefce8] border-[#f59e0b] animate-slot-hint"
                              : "bg-white border-[#e5d3b3] hover:border-[#0284c7]"
                      }`}
                    >
                      <span
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center shrink-0 ${
                          comp
                            ? "bg-white border-[#22c55e]"
                            : isActive
                              ? "bg-[#fef3c7] border-[#f59e0b]"
                              : "bg-[#f4ead8] border-[#d6b384]"
                        }`}
                      >
                        {comp ? (
                          <PartIcon id={comp.id} size={32} />
                        ) : (
                          <span className="text-sm font-black text-[#785836]">
                            {slot.slot}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-black text-[#5a6c79] uppercase tracking-wide">
                          {slot.label}
                        </p>
                        {comp ? (
                          <p className="text-sm font-black text-[#15803d] flex items-center gap-1 truncate">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            {comp.name}
                          </p>
                        ) : (
                          <p className="text-xs font-bold text-[#1c2b36] truncate">
                            {mode === "guided"
                              ? slot.hint
                              : "Pilih komponen yang tepat dari Kotak Perkakas"}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Related Knots shortcut pills */}
              <div className="pt-2 border-t border-[#e5d3b3] flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-black text-[#5a6c79] uppercase">
                  Simpul dipakai:
                </span>
                {activeRig.knotIds.map((kid) => (
                  <button
                    key={kid}
                    type="button"
                    onClick={() => onOpenKnot(kid)}
                    className="px-2.5 py-1 rounded-full bg-[#e0f2fe] hover:bg-[#bae6fd] text-[#0369a1] text-[10px] font-black cursor-pointer transition"
                  >
                    {KNOTS[kid]?.name ?? kid} &rarr;
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT PANEL: TACKLE BOX + BANG MANCING FEEDBACK + LAUNCH CTA */}
            <div className="flex flex-col rounded-3xl border-[3px] border-[#8b5e34] bg-[#fff8ec]/95 backdrop-blur-md shadow-2xl p-3.5 sm:p-4 min-h-0 overflow-hidden">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e5d3b3]">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[#281a0f]">
                    Kotak Perkakas
                  </h3>
                  <p className="text-[11px] text-[#604a34] font-semibold">
                    {mode === "solo"
                      ? "Hati-hati, ada komponen pengecoh!"
                      : "Ketuk atau seret alat ke slot yang berkedip"}
                  </p>
                </div>
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-[#f4ead8] text-[#785836]">
                  Salah: {mistakes}
                </span>
              </div>

              {/* Component Cards */}
              <div className="flex-1 overflow-y-auto py-2.5 grid grid-cols-2 gap-2 content-start">
                {toolboxItems.map((partId) => {
                  const comp = COMPONENTS[partId];
                  const used = placed.includes(partId);
                  return (
                    <button
                      key={partId}
                      type="button"
                      disabled={used}
                      draggable={!used}
                      onDragStart={() => setDragPart(partId)}
                      onDragEnd={() => {
                        setDragPart(null);
                        setDragOverSlot(null);
                      }}
                      onClick={() => handleCardClick(partId)}
                      className={`p-2.5 rounded-2xl border-2 text-left transition flex flex-col gap-1.5 ${
                        used
                          ? "bg-[#f1f5f9] border-[#e2e8f0] opacity-45 cursor-default"
                          : "bg-white border-[#d6b384] hover:border-[#0284c7] hover:-translate-y-0.5 cursor-pointer shadow-sm"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-9 h-9 rounded-xl bg-[#fffaf0] border border-[#e5d3b3] flex items-center justify-center shrink-0">
                          <PartIcon id={partId} size={28} />
                        </span>
                        <span className="text-xs font-black text-[#1c2b36] leading-tight">
                          {comp.shortName}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#5a6c79] leading-snug line-clamp-2">
                        {comp.role}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Bang Mancing live feedback */}
              {feedback && (
                <div
                  className={`mt-2 rounded-2xl border-2 p-2.5 flex items-start gap-2.5 text-xs ${
                    feedback.ok
                      ? "bg-[#f0fdf4] border-[#86efac] text-[#166534]"
                      : "bg-[#fff7ed] border-[#fdba74] text-[#9a3412]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/coach-bang-mancing.jpg"
                    alt="Bang Mancing"
                    className="w-8 h-8 rounded-full border border-[#f59e0b] object-cover shrink-0"
                  />
                  <p className="font-bold leading-snug">{feedback.message}</p>
                </div>
              )}

              {/* Launch Water Simulation CTA */}
              {isComplete && (
                <button
                  type="button"
                  onClick={handleLaunchSim}
                  className="btn-game mt-2.5 w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#16a34a] border-[#14532d] text-white text-sm font-black shadow-xl cursor-pointer"
                >
                  <Waves className="w-4 h-4" />
                  Uji Lempar ke Air
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RIG PICKER DRAWER MODAL (8 Rigs + Category Badges) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={() => {
            playCloseModal(muted);
            setDrawerOpen(false);
          }}
        >
          <div
            className="animate-menu-in w-full max-w-2xl rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-black">Pilih Rangkaian ({rigs.length})</h2>
                <p className="text-xs text-[#5a6c79] font-semibold">
                  Total bintang rangkaian: {totalRigStars} / {rigs.length * 3} ★
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  setDrawerOpen(false);
                }}
                aria-label="Tutup daftar rangkaian"
                className="p-2 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Badges strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {badges.map((badge) => (
                <div
                  key={badge.category}
                  className={`rounded-2xl border p-2 text-center ${
                    badge.unlocked
                      ? "bg-[#fef3c7] border-[#f59e0b]"
                      : "bg-white border-[#e5d3b3] opacity-75"
                  }`}
                >
                  <Award
                    className={`w-4 h-4 mx-auto ${
                      badge.unlocked ? "text-[#b45309]" : "text-[#94a3b8]"
                    }`}
                  />
                  <p className="text-[10px] font-black mt-0.5 truncate">{badge.title}</p>
                  <p className="text-[10px] text-[#5a6c79] font-bold">
                    {badge.completedCount}/{badge.totalCount}
                  </p>
                </div>
              ))}
            </div>

            {/* Grouped Rigs */}
            <div className="space-y-4">
              {CATEGORY_ORDER.map((cat) => {
                const items = rigs.filter((r) => r.category === cat);
                return (
                  <div key={cat} className="space-y-1.5">
                    <h3 className="text-xs font-black uppercase tracking-wide text-[#0f766e]">
                      {CATEGORY_LABELS[cat]}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {items.map((rig) => {
                        const stars = progress.rigs[rig.id]?.bestStars ?? 0;
                        const isActive = rig.id === activeRig.id;
                        return (
                          <button
                            key={rig.id}
                            type="button"
                            onClick={() => handleSwitchRig(rig.id)}
                            className={`text-left rounded-2xl border-2 p-3 transition cursor-pointer flex items-center justify-between gap-2 ${
                              isActive
                                ? "bg-[#e0f2fe] border-[#0284c7]"
                                : "bg-white border-[#e5d3b3] hover:border-[#0284c7]"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-black truncate">{rig.name}</p>
                              <p className="text-[10px] text-[#5a6c79] truncate">
                                {rig.targetFish.join(", ")} &bull; {rig.difficulty}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-0.5 text-[#f59e0b] shrink-0">
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className="w-3 h-3"
                                  fill={n <= stars ? "currentColor" : "none"}
                                  opacity={n <= stars ? 1 : 0.25}
                                />
                              ))}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#e5d3b3] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onBackToMenu();
                }}
                className="text-xs font-extrabold text-[#0284c7] hover:underline cursor-pointer"
              >
                &larr; Menu Utama
              </button>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  setDrawerOpen(false);
                  onResetAll();
                }}
                className="text-xs font-bold text-[#dc2626] hover:underline cursor-pointer"
              >
                Reset Progres
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INFO MODAL */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => {
            playCloseModal(muted);
            setInfoOpen(false);
          }}
        >
          <div
            className="animate-menu-in w-full max-w-md rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-black uppercase text-[#0f766e]">
                  {activeRig.spotCondition}
                </p>
                <h3 className="text-lg font-black">{activeRig.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  setInfoOpen(false);
                }}
                aria-label="Tutup info"
                className="p-1.5 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#334155]">
              {activeRig.summary}
            </p>
            <div className="rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] p-3 text-xs text-[#166534]">
              <p className="font-black mb-0.5">💡 Rahasia Rangkaian Ini</p>
              <p>{activeRig.lessonSummary}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                playCloseModal(muted);
                setInfoOpen(false);
              }}
              className="btn-game w-full py-2.5 rounded-2xl bg-[#0f9d8a] border-[#115e59] text-white text-xs font-black cursor-pointer"
            >
              Siap Rakit!
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
