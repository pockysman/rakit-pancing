import type { ComponentId } from "@/types/game";

interface PartIconProps {
  id: ComponentId;
  size?: number;
  className?: string;
}

export function PartIcon({ id, size = 36, className = "" }: PartIconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none",
    className,
    "aria-hidden": true as const,
  };

  switch (id) {
    case "stopper":
      return (
        <svg {...props}>
          <line x1="24" y1="4" x2="24" y2="44" stroke="currentColor" strokeWidth="2" opacity="0.45" />
          <ellipse cx="24" cy="24" rx="11" ry="7" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="24" cy="24" rx="3" ry="2.2" fill="#e2e8f0" />
        </svg>
      );

    case "pelampung":
      return (
        <svg {...props}>
          <line x1="24" y1="5" x2="24" y2="43" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="24" cy="24" rx="9" ry="13" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
          <rect x="16" y="24" width="16" height="6" rx="2" fill="#ffffff" />
          <ellipse cx="24" cy="10" rx="3.2" ry="5" fill="#facc15" />
        </svg>
      );

    case "pelampung-arus":
      return (
        <svg {...props}>
          <line x1="24" y1="3" x2="24" y2="45" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 9 L28 19 L27 33 L24 39 L21 33 L20 19 Z" fill="#f97316" stroke="#fff7ed" strokeWidth="1.4" />
          <rect x="21" y="23" width="6" height="6" fill="#fef08a" />
          <line x1="24" y1="4" x2="24" y2="11" stroke="#22c55e" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );

    case "timah-merica":
      return (
        <svg {...props}>
          <line x1="24" y1="5" x2="24" y2="43" stroke="currentColor" strokeWidth="1.8" opacity="0.45" />
          <circle cx="24" cy="18" r="6" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="24" cy="30" r="6" fill="#475569" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="22" cy="16" r="1.5" fill="#cbd5e1" />
          <circle cx="22" cy="28" r="1.5" fill="#cbd5e1" />
        </svg>
      );

    case "timah-bolong":
      return (
        <svg {...props}>
          <line x1="8" y1="24" x2="40" y2="24" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="24" cy="24" rx="12" ry="9" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3" fill="#0f172a" />
          <path d="M18 19 Q24 16 29 19" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
        </svg>
      );

    case "timah-split":
      return (
        <svg {...props}>
          <line x1="24" y1="4" x2="24" y2="44" stroke="currentColor" strokeWidth="2" opacity="0.45" />
          <circle cx="24" cy="24" r="9.5" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.6" />
          <path d="M24 14.5 L24 24 L31 29" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="20" cy="20" r="1.8" fill="#cbd5e1" />
        </svg>
      );

    case "timah-bandul":
      return (
        <svg {...props}>
          <circle cx="24" cy="9" r="3.5" stroke="#94a3b8" strokeWidth="2.2" />
          <path d="M24 12 L34 33 L24 42 L14 33 Z" fill="#475569" stroke="#e2e8f0" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 12 L24 42" stroke="#94a3b8" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );

    case "timah-laut":
      return (
        <svg {...props}>
          <circle cx="24" cy="10" r="3.8" stroke="#cbd5e1" strokeWidth="2.4" />
          <path d="M24 13 C12 19 9 32 15 38 C20 43 28 43 33 38 C39 32 36 19 24 13 Z" fill="#334155" stroke="#e2e8f0" strokeWidth="1.8" />
          <path d="M18 24 Q24 20 30 28" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "timah-peluru":
      return (
        <svg {...props}>
          <line x1="24" y1="4" x2="24" y2="44" stroke="#38bdf8" strokeWidth="2" opacity="0.65" />
          <path d="M24 9 L34 35 C34 37 14 37 14 35 Z" fill="#475569" stroke="#e2e8f0" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20 28 L24 16 L26 28" stroke="#cbd5e1" strokeWidth="1.4" opacity="0.6" />
        </svg>
      );

    case "kili-kili":
      return (
        <svg {...props}>
          <circle cx="24" cy="11" r="5" stroke="#eab308" strokeWidth="2.6" />
          <rect x="19.5" y="18" width="9" height="12" rx="3" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.4" />
          <circle cx="24" cy="37" r="5" stroke="#eab308" strokeWidth="2.6" />
        </svg>
      );

    case "kili-cabang":
      return (
        <svg {...props}>
          <circle cx="24" cy="10" r="4.5" stroke="#eab308" strokeWidth="2.5" />
          <circle cx="38" cy="24" r="4.5" stroke="#eab308" strokeWidth="2.5" />
          <circle cx="24" cy="38" r="4.5" stroke="#eab308" strokeWidth="2.5" />
          <rect x="19" y="19" width="10" height="10" rx="2.5" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.5" />
          <line x1="24" y1="14.5" x2="24" y2="19" stroke="#eab308" strokeWidth="2.5" />
          <line x1="29" y1="24" x2="33.5" y2="24" stroke="#eab308" strokeWidth="2.5" />
          <line x1="24" y1="29" x2="24" y2="33.5" stroke="#eab308" strokeWidth="2.5" />
        </svg>
      );

    case "kili-besar":
      return (
        <svg {...props}>
          <circle cx="24" cy="10" r="6" stroke="#f59e0b" strokeWidth="3.4" />
          <rect x="17.5" y="17.5" width="13" height="13" rx="3.5" fill="#b45309" stroke="#fde68a" strokeWidth="1.6" />
          <circle cx="24" cy="38" r="6" stroke="#f59e0b" strokeWidth="3.4" />
        </svg>
      );

    case "leader":
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="14" stroke="#38bdf8" strokeWidth="3" strokeDasharray="7 3" />
          <circle cx="24" cy="24" r="8.5" stroke="#0284c7" strokeWidth="2.2" />
          <path d="M35 31 L42 39" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case "senar-pe":
      return (
        <svg {...props}>
          <rect x="10" y="12" width="28" height="24" rx="5" fill="#0f766e" stroke="#5eead4" strokeWidth="2" />
          <line x1="10" y1="18" x2="38" y2="18" stroke="#99f6e4" strokeWidth="2" />
          <line x1="10" y1="24" x2="38" y2="24" stroke="#2dd4bf" strokeWidth="2" />
          <line x1="10" y1="30" x2="38" y2="30" stroke="#99f6e4" strokeWidth="2" />
          <path d="M38 24 C43 24 44 36 39 41" stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case "senar-bawah":
      return (
        <svg {...props}>
          <circle cx="24" cy="9" r="3" fill="#eab308" />
          <path d="M24 12 C18 20 30 28 24 38" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="24" cy="39" r="3" fill="#64748b" />
          <path d="M12 24 H20" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="2 2" />
        </svg>
      );

    case "neklin":
      return (
        <svg {...props}>
          <path d="M11 37 L22 14 L26 24 L37 11" stroke="#94a3b8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="11" cy="37" r="3.6" stroke="#facc15" strokeWidth="2" />
          <circle cx="37" cy="11" r="3.6" stroke="#facc15" strokeWidth="2" />
        </svg>
      );

    case "snap":
      return (
        <svg {...props}>
          <circle cx="24" cy="9" r="3.5" fill="#eab308" />
          <path d="M18 12 C18 7 30 7 30 14 L30 31 C30 40 18 40 18 31 L18 20 L27 26" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "kail-umpan":
      return (
        <svg {...props}>
          <circle cx="30" cy="9" r="3.4" stroke="#94a3b8" strokeWidth="2" />
          <path d="M30 12 v18 a10 10 0 0 1 -20 0 v-4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M10 26 l5 3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11" cy="34" r="6" fill="#d97706" stroke="#fde68a" strokeWidth="1.6" />
        </svg>
      );

    case "kail-cabang-dua":
      return (
        <svg {...props}>
          <path d="M24 5 L13 21" stroke="#38bdf8" strokeWidth="2" />
          <path d="M24 5 L35 30" stroke="#38bdf8" strokeWidth="2" />
          <path d="M13 21 v6 a4.5 4.5 0 0 1 -9 0" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="6" cy="29" r="3.8" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
          <path d="M35 30 v7 a5 5 0 0 1 -10 0" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="27" cy="39" r="4" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
        </svg>
      );

    case "kail-samping":
      return (
        <svg {...props}>
          <line x1="11" y1="6" x2="11" y2="42" stroke="#38bdf8" strokeWidth="2.2" opacity="0.7" />
          <line x1="11" y1="20" x2="31" y2="20" stroke="#38bdf8" strokeWidth="2.4" />
          <circle cx="11" cy="20" r="3" fill="#eab308" />
          <path d="M31 20 v12 a6.5 6.5 0 0 1 -13 0" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="34" r="4.5" fill="#dc2626" stroke="#fecaca" strokeWidth="1.4" />
        </svg>
      );

    case "kail-laut":
      return (
        <svg {...props}>
          <circle cx="31" cy="9" r="4" stroke="#cbd5e1" strokeWidth="2.6" />
          <path d="M31 13 v18 a11 11 0 0 1 -22 0 v-5" stroke="#94a3b8" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M9 26 l6 4" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M7 33 Q14 27 20 35 Q12 42 7 33 Z" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.4" />
        </svg>
      );

    case "kail-atas":
      return (
        <svg {...props}>
          <line x1="12" y1="24" x2="29" y2="14" stroke="#94a3b8" strokeWidth="2.6" />
          <circle cx="29" cy="14" r="3" fill="#facc15" />
          <path d="M29 14 v16 a7.5 7.5 0 0 1 -15 0 v-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 27 l5 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "kail-ekor":
      return (
        <svg {...props}>
          <line x1="8" y1="14" x2="24" y2="14" stroke="#94a3b8" strokeWidth="2.4" strokeDasharray="3 2" />
          <path d="M24 14 L34 14 v17 a7.5 7.5 0 0 1 -15 0 v-2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M19 29 l5 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="14" r="2.8" fill="#eab308" />
        </svg>
      );

    case "umpan-hidup":
      return (
        <svg {...props}>
          <path d="M35 24 L44 16 L42 24 L44 32 Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.3" />
          <ellipse cx="22" cy="24" rx="14" ry="8" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />
          <path d="M18 16 Q24 10 30 17" fill="#3b82f6" />
          <circle cx="13" cy="22" r="2" fill="#0f172a" />
          <path d="M19 19 L21 29 M25 19 L27 29" stroke="#1e40af" strokeWidth="1.2" opacity="0.55" />
        </svg>
      );

    case "soft-lure":
      return (
        <svg {...props}>
          <path d="M8 20 C16 14 26 16 32 22 C37 27 40 31 44 26" stroke="#84cc16" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 18 L24 27 Q30 31 28 21" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="13" cy="18" r="2" fill="#0f172a" />
          <path d="M38 28 Q42 35 35 37" stroke="#65a30d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
  }
}
