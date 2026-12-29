"use client";

import { useState } from "react";
import {
  ChevronRight,
  HelpCircle,
  Play,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  playCloseModal,
  playHelpChime,
  playMenuHover,
  playOpenMenu,
  playPreviewSoon,
  playSelectKnot,
  playStartGame,
} from "@/lib/sound";
import type { DojoProgress, KnotDefinition, KnotId } from "@/types/game";

interface MainMenuScreenProps {
  knots: KnotDefinition[];
  recommendedKnot: KnotDefinition;
  dojoProgress: Record<string, DojoProgress>;
  knotStars: { earned: number; max: number };
  muted: boolean;
  onStartPlay: (knotId: KnotId) => void;
  onToggleMute: () => void;
  onResetAll: () => void;
}

const MEDAL_LABEL = {
  none: "",
  bronze: "Perunggu",
  silver: "Perak",
  gold: "Emas",
};

type MenuModal = "none" | "knots" | "help" | "rig-soon";

export function MainMenuScreen({
  knots,
  recommendedKnot,
  dojoProgress,
  knotStars,
  muted,
  onStartPlay,
  onToggleMute,
  onResetAll,
}: MainMenuScreenProps) {
  const [modal, setModal] = useState<MenuModal>("none");

  function openModal(next: MenuModal) {
    if (next === "knots") {
      playOpenMenu(muted);
    } else if (next === "help") {
      playHelpChime(muted);
    } else if (next === "rig-soon") {
      playPreviewSoon(muted);
    }
    setModal(next);
  }

  function closeModal() {
    playCloseModal(muted);
    setModal("none");
  }

  const startPrefix = knotStars.earned > 0 ? "Lanjut" : "Mulai";

  return (
    <section
      aria-label="Menu Utama Rakit Pancing"
      className="fixed inset-0 w-screen h-dvh overflow-hidden select-none bg-[#1c3d49]"
    >
      {/* Full-bleed golden-hour lakeside pier illustration */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/main-menu-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Soft far-left atmospheric wash for crisp button legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#102834]/58 via-[#16303a]/28 to-transparent sm:w-[54%]"
      />
      {/* Subtle top-center glow behind symmetrical logo */}
      <div
        aria-hidden="true"
        className="absolute top-[-70px] left-1/2 -translate-x-1/2 w-[min(96vw,700px)] h-[270px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(20, 38, 52, 0.36) 0%, rgba(20, 38, 52, 0.14) 55%, rgba(20, 38, 52, 0) 78%)",
        }}
      />

      {/* Top-Right Compact HUD */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-20 flex items-center gap-2 pointer-events-auto">
        <div
          aria-label={`Total bintang ${knotStars.earned} dari ${knotStars.max}`}
          className="inline-flex items-center gap-2 h-11 sm:h-12 px-3 sm:px-4 rounded-full bg-gradient-to-b from-[#fffbf0] to-[#f5e7c8] border-[2.5px] border-b-4 border-[#3a2516] border-b-[#b89768] shadow-lg"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0">
            <Star
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#b45309]"
              fill="#fbbf24"
              strokeWidth={2.2}
            />
          </span>
          <span className="tabular-nums text-base sm:text-lg font-black text-[#3a2516] leading-none">
            {knotStars.earned}
            <span className="text-xs sm:text-sm font-bold text-[#785836] ml-1">
              / {knotStars.max}
            </span>
          </span>
        </div>

        <button
          type="button"
          onMouseEnter={() => playMenuHover(muted)}
          onClick={() => openModal("help")}
          aria-label="Cara Main"
          title="Cara Main"
          className="btn-game w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#fffbf0] to-[#f5e7c8] border-[#3a2516] border-b-[#b89768] text-[#b45309] flex items-center justify-center shadow-lg cursor-pointer"
        >
          <HelpCircle className="w-5 h-5 sm:w-[22px] sm:h-[22px]" strokeWidth={2.6} />
        </button>

        <button
          type="button"
          onMouseEnter={() => playMenuHover(muted)}
          onClick={onToggleMute}
          aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
          title={muted ? "Aktifkan suara" : "Bisukan suara"}
          className="btn-game w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#fffbf0] to-[#f5e7c8] border-[#3a2516] border-b-[#b89768] text-[#3a2516] flex items-center justify-center shadow-lg cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-[#64748b]" strokeWidth={2.5} />
          ) : (
            <Volume2 className="w-5 h-5" strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Top-Center Symmetrical Logo (stays cleanly above the fishing rod tip on desktop) */}
      <header className="animate-menu-in absolute top-14 sm:top-3.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center pointer-events-none w-max max-w-[94vw]">
        <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
          {/* Left golden flourish */}
          <div className="hidden sm:flex items-center gap-1">
            <span className="w-2 h-2 rotate-45 bg-[#fffbf0] border-[1.5px] border-[#281a0f] shadow-sm" />
            <span className="w-20 md:w-28 h-[3px] rounded-full bg-[#fde047] shadow-[0_2px_0_rgba(40,26,15,0.65)]" />
            <span className="w-2.5 h-2.5 rotate-45 bg-[#fde047] border-2 border-[#281a0f] shadow-sm" />
          </div>

          {/* Center circular hook emblem */}
          <div className="w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-full p-[4px] bg-gradient-to-b from-[#fde047] to-[#d97706] border-[3px] border-[#281a0f] shadow-[0_5px_12px_rgba(20,14,8,0.45)] flex items-center justify-center shrink-0">
            <div className="w-full h-full rounded-full bg-gradient-to-b from-[#1e587a] to-[#0e2d44] border-2 border-[#fff8e1] flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/sprite-hook.png"
                alt="Ikon Kail"
                className="w-[78%] h-[78%] object-contain -rotate-12 translate-x-[1px] drop-shadow"
              />
            </div>
          </div>

          {/* Right golden flourish */}
          <div className="hidden sm:flex items-center gap-1">
            <span className="w-2.5 h-2.5 rotate-45 bg-[#fde047] border-2 border-[#281a0f] shadow-sm" />
            <span className="w-20 md:w-28 h-[3px] rounded-full bg-[#fde047] shadow-[0_2px_0_rgba(40,26,15,0.65)]" />
            <span className="w-2 h-2 rotate-45 bg-[#fffbf0] border-[1.5px] border-[#281a0f] shadow-sm" />
          </div>
        </div>

        {/* Single-line bold outlined title */}
        <h1 className="relative mt-1 sm:mt-1.5 font-black tracking-[0.02em] leading-none text-center whitespace-nowrap text-[clamp(2rem,4.6vw,3.15rem)]">
          {/* Stroke & drop shadow layer */}
          <span
            aria-hidden="true"
            className="block select-none text-[#281a0f]"
            style={{
              WebkitTextStroke: "8px #281a0f",
              textShadow: "0 5px 0 rgba(20, 12, 6, 0.55)",
            }}
          >
            RAKIT PANCING
          </span>
          {/* Cream-to-gold gradient fill layer */}
          <span
            className="absolute inset-0 block bg-gradient-to-b from-[#fffbe8] via-[#fde047] to-[#f59e0b] bg-clip-text text-transparent"
            style={{ WebkitTextFillColor: "transparent" }}
          >
            RAKIT PANCING
          </span>
        </h1>

        {/* Navy & gold subtitle ribbon */}
        <div className="mt-1.5 sm:mt-2 px-5 sm:px-7 py-1 sm:py-1.5 rounded-full bg-gradient-to-b from-[#1c4e6b] to-[#103046] border-2 border-b-[3px] border-[#fbbf24] shadow-[0_4px_10px_rgba(11,32,48,0.45)]">
          <p className="text-[10px] sm:text-xs font-extrabold tracking-[0.1em] text-[#fff5d6] uppercase whitespace-nowrap">
            Sekolah Simpul Memancing Pemula
          </p>
        </div>
      </header>

      {/* Lower-Left Interactive Column */}
      <div
        className="animate-menu-in relative sm:absolute z-10 w-full sm:w-[min(45vw,452px)] px-4 sm:px-0 h-full sm:h-auto flex flex-col justify-end sm:justify-start pb-6 sm:pb-0 sm:left-[5.2%] sm:bottom-[6.5%] gap-3 sm:gap-3.5"
        style={{ animationDelay: "60ms" }}
      >
        {/* Bang Mancing Greeting Bubble */}
        <div className="relative flex items-center min-h-[72px] sm:min-h-[78px] pl-[78px] sm:pl-[86px] pr-4 sm:pr-5 py-2.5 rounded-full bg-gradient-to-b from-[#fffbf0]/97 to-[#f4e8ce]/96 border-[2.5px] border-[#3a2516] shadow-[0_6px_16px_rgba(20,14,8,0.28)]">
          <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-[76px] h-[76px] sm:w-[82px] sm:h-[82px] rounded-full p-[3px] bg-[#f59e0b] border-[2.5px] border-[#281a0f] shadow-[0_5px_12px_rgba(20,14,8,0.38)] overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/coach-bang-mancing.jpg"
              alt="Bang Mancing"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="min-w-0 leading-snug">
            <p className="text-[10px] sm:text-[11px] font-black tracking-[0.08em] text-[#b45309] uppercase">
              Bang Mancing
            </p>
            <p className="text-xs sm:text-[15px] font-extrabold text-[#281a0f]">
              {knotStars.earned > 0
                ? `"Mantap! Sudah ${knotStars.earned} bintang, lanjut latihan!"`
                : `"Yuk belajar ikat 4 simpul wajib dari nol sampai rapi!"`}
            </p>
          </div>
        </div>

        {/* Button 1: MULAI MAIN (Primary Amber-Gold) */}
        <button
          type="button"
          onMouseEnter={() => playMenuHover(muted)}
          onClick={() => {
            playStartGame(muted);
            onStartPlay(recommendedKnot.id);
          }}
          className="btn-menu-3d group w-full flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-3.5 sm:py-4 rounded-[24px] bg-gradient-to-b from-[#fdd44a] to-[#f5950e] border-[#281a0f] border-b-[#b05606] cursor-pointer text-left overflow-hidden"
        >
          {/* Glossy top sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-1 h-[40%] rounded-2xl bg-gradient-to-b from-white/40 to-white/5"
          />
          <span className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fffbeb] border-[2.5px] border-[#281a0f] shadow-[0_3px_0_rgba(120,50,0,0.3)] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
            <Play
              className="w-6 h-6 sm:w-7 sm:h-7 text-[#c25c06] translate-x-[1.5px]"
              fill="#c25c06"
              strokeWidth={2}
            />
          </span>
          <div className="relative z-10 min-w-0 flex-1">
            <span className="relative block font-black tracking-wide leading-none text-2xl sm:text-[29px]">
              <span
                aria-hidden="true"
                className="block text-[#281a0f]"
                style={{
                  WebkitTextStroke: "5px #281a0f",
                  textShadow: "0 2px 0 rgba(92,34,4,0.45)",
                }}
              >
                MULAI MAIN
              </span>
              <span className="absolute inset-0 block text-[#fffdf5]">
                MULAI MAIN
              </span>
            </span>
            <span className="inline-flex mt-1.5 px-2.5 py-0.5 rounded-full bg-[#662a04]/55 text-[#fff8e1] text-[11px] sm:text-xs font-extrabold truncate max-w-full">
              {startPrefix}: {recommendedKnot.name}
            </span>
          </div>
          <ChevronRight
            className="relative z-10 w-6 h-6 text-[#281a0f] shrink-0 transition-transform group-hover:translate-x-1"
            strokeWidth={3.2}
          />
        </button>

        {/* Button 2: PILIH SIMPUL (Secondary Sky-Blue) */}
        <button
          type="button"
          onMouseEnter={() => playMenuHover(muted)}
          onClick={() => openModal("knots")}
          className="btn-menu-3d group w-full flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-3 sm:py-3.5 rounded-[22px] bg-gradient-to-b from-[#3ec0f8] to-[#0484c7] border-[#112d44] border-b-[#035e94] cursor-pointer text-left overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-1 h-[40%] rounded-2xl bg-gradient-to-b from-white/35 to-white/5"
          />
          <span className="relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/25 border-2 border-[#112d44] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7"
              fill="none"
              aria-hidden="true"
            >
              <ellipse
                cx="11.5"
                cy="16"
                rx="5.5"
                ry="6.5"
                stroke="#ffffff"
                strokeWidth="2.8"
              />
              <ellipse
                cx="20.5"
                cy="16"
                rx="5.5"
                ry="6.5"
                stroke="#ffffff"
                strokeWidth="2.8"
              />
              <path
                d="M2.5 16h3.5M26 16h3.5"
                stroke="#ffffff"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div className="relative z-10 min-w-0 flex-1">
            <span className="relative block font-black tracking-wide leading-none text-xl sm:text-[23px]">
              <span
                aria-hidden="true"
                className="block text-[#112d44]"
                style={{ WebkitTextStroke: "4.5px #112d44" }}
              >
                PILIH SIMPUL
              </span>
              <span className="absolute inset-0 block text-white">
                PILIH SIMPUL
              </span>
            </span>
            <p className="mt-1 text-[11px] sm:text-xs font-extrabold text-[#e8f7ff] truncate">
              Clinch, Loop, Dropper &amp; FG
            </p>
          </div>
          <span className="relative z-10 inline-flex items-center justify-center min-w-[44px] h-7 sm:h-8 px-2.5 rounded-full bg-[#fffbeb] border-2 border-[#112d44] text-[#035e94] text-sm font-black tabular-nums shrink-0">
            {knots.length}
          </span>
          <ChevronRight
            className="relative z-10 w-5 h-5 text-white shrink-0 transition-transform group-hover:translate-x-1"
            strokeWidth={3.2}
          />
        </button>

        {/* Button 3: BUAT RANGKAIAN (Upcoming Rig Builder Mode) */}
        <button
          type="button"
          onMouseEnter={() => playMenuHover(muted)}
          onClick={() => openModal("rig-soon")}
          className="btn-menu-3d group w-full flex items-center gap-3.5 sm:gap-4 px-4 sm:px-5 py-3 sm:py-3.5 rounded-[22px] bg-gradient-to-b from-[#fffbf0] to-[#eee5ce] border-[#3a2516] border-b-[#b6a280] cursor-pointer text-left overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-1 h-[40%] rounded-2xl bg-gradient-to-b from-white/55 to-white/5"
          />
          <span className="relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#d7f5ec] to-[#b0e3d6] border-2 border-[#165c52] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
            {/* Inline fishing rig icon: line + bobber + sinker + J-hook */}
            <svg
              viewBox="0 0 36 36"
              className="w-7 h-7"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 4v21M14 19h10v6"
                stroke="#13443e"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20 25a4 4 0 0 0 8 0"
                stroke="#13443e"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              {/* Bobber (pelampung) */}
              <path
                d="M9 11a5 5 0 0 1 10 0H9z"
                fill="#dc4437"
                stroke="#13443e"
                strokeWidth="1.7"
              />
              <path
                d="M9 11a5 5 0 0 0 10 0H9z"
                fill="#fffaf0"
                stroke="#13443e"
                strokeWidth="1.7"
              />
              {/* Sinker (timah) */}
              <polygon
                points="14,23.5 10.2,29.5 14,31.5 17.8,29.5"
                fill="#5f727d"
                stroke="#13443e"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="relative z-10 min-w-0 flex-1">
            <span className="block font-black tracking-wide leading-tight text-lg sm:text-[21px] text-[#281a0f]">
              BUAT RANGKAIAN
            </span>
            <p className="mt-0.5 text-[11px] sm:text-xs font-extrabold text-[#604a34] truncate">
              Rakit kail, pelampung &amp; timah
            </p>
          </div>
          <span className="relative z-10 inline-flex items-center justify-center px-3 py-1 rounded-full bg-gradient-to-b from-[#fbbf24] to-[#d97706] border-2 border-[#281a0f] text-[#281a0f] text-[10px] sm:text-[11px] font-black tracking-wider uppercase shrink-0">
            Segera
          </span>
        </button>

        {/* Subtle footer note */}
        <p className="text-center text-[11px] sm:text-xs font-bold text-[#fff8e4]/95 drop-shadow-[0_1.5px_2px_rgba(12,24,30,0.8)] pt-0.5">
          Cocok untuk pemula &bull; Sentuh, seret, atau klik &bull; Desktop &amp; HP
        </p>
      </div>

      {/* MODAL: PILIH SIMPUL */}
      {modal === "knots" && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="animate-menu-in w-full max-w-lg rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-black">Pilih Simpul</h2>
                <p className="text-xs text-[#5a6c79] font-semibold">
                  Total bintang: {knotStars.earned} / {knotStars.max} ★
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup daftar simpul"
                className="p-2 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {knots.map((knot) => {
                const prog = dojoProgress[knot.id];
                const stars = prog?.bestStars ?? 0;
                const medal = prog?.bestMedal ?? "none";
                const isRecommended = knot.id === recommendedKnot.id;
                return (
                  <button
                    key={knot.id}
                    type="button"
                    onMouseEnter={() => playMenuHover(muted)}
                    onClick={() => {
                      playSelectKnot(muted);
                      setModal("none");
                      onStartPlay(knot.id);
                    }}
                    className={`w-full text-left rounded-2xl border-2 p-3.5 transition cursor-pointer flex items-center justify-between gap-3 ${
                      isRecommended
                        ? "bg-[#e0f2fe] border-[#0284c7]"
                        : "bg-white border-[#e5d3b3] hover:border-[#0284c7]"
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black truncate">
                          {knot.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f4ead8] font-bold shrink-0">
                          {knot.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5a6c79] line-clamp-1">
                        {knot.bestFor}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-0.5 text-[#f59e0b]">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className="w-3.5 h-3.5"
                            fill={n <= stars ? "currentColor" : "none"}
                            opacity={n <= stars ? 1 : 0.28}
                          />
                        ))}
                      </span>
                      {medal !== "none" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-black">
                          {MEDAL_LABEL[medal]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#e5d3b3] flex items-center justify-between">
              <span className="text-[11px] text-[#5a6c79] font-semibold">
                Progres disimpan otomatis di perangkat ini
              </span>
              <button
                type="button"
                onClick={() => {
                  playCloseModal(muted);
                  onResetAll();
                  setModal("none");
                }}
                className="text-xs font-bold text-[#dc2626] hover:underline cursor-pointer"
              >
                Reset Progres
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CARA MAIN */}
      {modal === "help" && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="animate-menu-in w-full max-w-md rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/coach-bang-mancing.jpg"
                  alt="Bang Mancing"
                  className="w-12 h-12 rounded-2xl border-2 border-[#f59e0b] object-cover shrink-0"
                />
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wide text-[#0284c7]">
                    Panduan Singkat
                  </p>
                  <h2 className="text-lg font-black leading-tight">
                    Cara Main Rakit Pancing
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup panduan"
                className="p-1.5 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
              <span className="px-2.5 py-0.5 rounded-full bg-[#e0f2fe] text-[#0369a1]">
                Biru = Senar Utama
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#fef3c7] text-[#b45309]">
                Oranye = Ujung Senar
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#e2e8f0] text-[#334155]">
                Logam = Kail / Alat
              </span>
            </div>

            <ol className="space-y-2.5 text-xs leading-relaxed">
              <li className="rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] p-3">
                <p className="font-black text-[#0369a1] mb-0.5">
                  1. Ikuti Arah &amp; Seret Senar
                </p>
                <p>
                  Masukkan ujung senar ke lubang kail, lilitkan rapi, lalu
                  selipkan ke celah sesuai petunjuk interaktif.
                </p>
              </li>
              <li className="rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] p-3">
                <p className="font-black text-[#15803d] mb-0.5">
                  2. Basahi &amp; Tarik di Zona Hijau
                </p>
                <p>
                  Ketuk tetes air untuk melumasi simpul, lalu tekan tepat saat
                  kekencangan berada di zona hijau agar rapat sempurna.
                </p>
              </li>
              <li className="rounded-2xl bg-[#fff7ed] border border-[#fed7aa] p-3">
                <p className="font-black text-[#c2410c] mb-0.5">
                  3. Gunting Sisa &amp; Raih Medali
                </p>
                <p>
                  Potong sisa ujung senar tepat di garis potong dan kumpulkan
                  hingga 3 bintang emas di tiap simpul!
                </p>
              </li>
            </ol>

            <button
              type="button"
              onClick={closeModal}
              className="btn-game w-full py-2.5 rounded-2xl bg-[#0284c7] border-[#075985] text-white text-xs font-black cursor-pointer"
            >
              Siap, Mengerti!
            </button>
          </div>
        </div>
      )}

      {/* MODAL: BUAT RANGKAIAN (SEGERA HADIR) */}
      {modal === "rig-soon" && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="animate-menu-in w-full max-w-md rounded-3xl border-[3px] border-[#d6b384] bg-[#fffaf0] text-[#1c2b36] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#d7f5ec] to-[#b0e3d6] border-2 border-[#165c52] flex items-center justify-center shrink-0">
                  <Sparkles className="w-6 h-6 text-[#13443e]" />
                </span>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] text-[10px] font-black uppercase tracking-wide">
                    Segera Hadir
                  </span>
                  <h2 className="text-lg font-black leading-tight mt-0.5">
                    Mode Buat Rangkaian
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup info Buat Rangkaian"
                className="p-1.5 rounded-xl bg-[#f4ead8] hover:bg-[#e5d3b3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#4a5568] leading-relaxed">
              Di proyek tahap berikutnya, kamu bakal bisa merakit rangkaian
              pancing lengkap sendiri—memilih kombinasi{" "}
              <strong className="text-[#1c2b36]">
                kail, pelampung, timah, dan kili-kili
              </strong>{" "}
              untuk berbagai teknik memancing.
            </p>

            <div className="rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] p-3 text-xs text-[#166534] font-semibold">
              Sebelum itu, yuk kuasai dulu 4 simpul wajib supaya rangkaianmu
              nanti tidak gampang putus!
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeModal}
                className="btn-game flex-1 py-2.5 rounded-2xl bg-[#f4ead8] border-[#c9ae80] text-[#1c2b36] text-xs font-extrabold cursor-pointer"
              >
                Nanti Dulu
              </button>
              <button
                type="button"
                onClick={() => {
                  playStartGame(muted);
                  setModal("none");
                  onStartPlay(recommendedKnot.id);
                }}
                className="btn-game flex-1 py-2.5 rounded-2xl bg-[#f59e0b] border-[#b45309] text-[#281a0f] text-xs font-black cursor-pointer"
              >
                Latihan Simpul Dulu
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
