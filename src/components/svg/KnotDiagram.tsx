import type { KnotId } from "@/types/game";

interface KnotDiagramProps {
  id: KnotId;
}

export function KnotDiagram({ id }: KnotDiagramProps) {
  switch (id) {
    case "improved-clinch":
      return (
        <svg viewBox="0 0 360 118" className="w-full h-auto block" role="img" aria-label="Diagram langkah Improved Clinch Knot">
          <g transform="translate(8,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="24" cy="50" r="9" stroke="#94a3b8" strokeWidth="3" fill="none" />
            <path d="M33 47 H96" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M24 50 C14 50 14 34 36 34 C56 34 78 60 96 60" stroke="#f59e0b" strokeWidth="2.5" fill="none" strokeDasharray="4 2" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">1. Masukkan</text>
          </g>
          <g transform="translate(126,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="22" cy="50" r="9" stroke="#94a3b8" strokeWidth="3" fill="none" />
            <line x1="31" y1="50" x2="96" y2="50" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M38 50 c4-14 8 14 12 0 c4-14 8 14 12 0 c4-14 8 14 12 0 c4-14 8 14 12 0" stroke="#f59e0b" strokeWidth="2.4" fill="none" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">2. Lilit 5–6×</text>
          </g>
          <g transform="translate(244,8)">
            <rect x="0" y="0" width="108" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="22" cy="50" r="9" stroke="#94a3b8" strokeWidth="3" fill="none" />
            <line x1="31" y1="50" x2="100" y2="50" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M34 45 q6-10 12 0 t12 0 t12 0" stroke="#f59e0b" strokeWidth="2.4" fill="none" />
            <path d="M70 46 Q46 22 36 46 Q56 76 84 62" stroke="#16a34a" strokeWidth="2.3" fill="none" />
            <text x="54" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">3. Tarik Rapat</text>
          </g>
        </svg>
      );

    case "loop-knot":
      return (
        <svg viewBox="0 0 360 118" className="w-full h-auto block" role="img" aria-label="Diagram langkah Loop Knot">
          <g transform="translate(8,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="14" y1="50" x2="94" y2="50" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="52" cy="50" r="14" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">1. Longgar</text>
          </g>
          <g transform="translate(126,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="20" cy="48" r="8" stroke="#94a3b8" strokeWidth="3" fill="none" />
            <path d="M20 40 C58 24 68 72 20 56" stroke="#0284c7" strokeWidth="2.5" fill="none" />
            <path d="M56 38 Q72 48 56 58 Q74 52 94 42" stroke="#f59e0b" strokeWidth="2.4" fill="none" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">2. Masuk Lure</text>
          </g>
          <g transform="translate(244,8)">
            <rect x="0" y="0" width="108" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="20" cy="48" r="8" stroke="#94a3b8" strokeWidth="3" fill="none" />
            <ellipse cx="40" cy="48" rx="18" ry="12" stroke="#16a34a" strokeWidth="2.5" fill="none" />
            <line x1="58" y1="48" x2="98" y2="48" stroke="#0284c7" strokeWidth="2.6" />
            <circle cx="62" cy="48" r="5" fill="#f59e0b" />
            <text x="54" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">3. Gelang Bebas</text>
          </g>
        </svg>
      );

    case "dropper-loop":
      return (
        <svg viewBox="0 0 360 118" className="w-full h-auto block" role="img" aria-label="Diagram langkah Dropper Loop">
          <g transform="translate(8,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <path d="M12 52 H32 C38 22 68 22 74 52 H96" stroke="#0284c7" strokeWidth="2.6" fill="none" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">1. Lipat Loop</text>
          </g>
          <g transform="translate(126,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="54" x2="94" y2="54" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M32 54 q6-10 12 0 t12 0 t12 0" stroke="#f59e0b" strokeWidth="2.6" fill="none" />
            <path d="M44 46 C44 20 62 20 62 46" stroke="#16a34a" strokeWidth="2.4" fill="none" strokeDasharray="3 2" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">2. Putar 5–6×</text>
          </g>
          <g transform="translate(244,8)">
            <rect x="0" y="0" width="108" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="58" x2="96" y2="58" stroke="#0284c7" strokeWidth="2.8" />
            <rect x="44" y="52" width="20" height="11" rx="5" fill="#f59e0b" />
            <ellipse cx="54" cy="34" rx="10" ry="18" stroke="#16a34a" strokeWidth="2.6" fill="none" />
            <text x="54" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">3. Cabang Tegak</text>
          </g>
        </svg>
      );

    case "fg-albright":
      return (
        <svg viewBox="0 0 360 118" className="w-full h-auto block" role="img" aria-label="Diagram langkah FG / Albright Knot">
          <g transform="translate(8,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <path d="M12 40 H70 C82 40 82 60 70 60 H12" stroke="#94a3b8" strokeWidth="3.2" fill="none" />
            <line x1="96" y1="50" x2="48" y2="50" stroke="#0d9488" strokeWidth="2.5" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">1. Tekuk Leader</text>
          </g>
          <g transform="translate(126,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="50" x2="72" y2="50" stroke="#94a3b8" strokeWidth="4" />
            <path d="M24 50 c4-13 6 13 10 0 c4-13 6 13 10 0 c4-13 6 13 10 0 c4-13 6 13 10 0" stroke="#0d9488" strokeWidth="2.4" fill="none" />
            <line x1="68" y1="50" x2="96" y2="50" stroke="#0d9488" strokeWidth="2.5" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">2. Lilit 10–14×</text>
          </g>
          <g transform="translate(244,8)">
            <rect x="0" y="0" width="108" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="50" x2="42" y2="50" stroke="#94a3b8" strokeWidth="4" />
            <rect x="38" y="44" width="32" height="12" rx="6" fill="#0d9488" stroke="#16a34a" strokeWidth="1.8" />
            <line x1="70" y1="50" x2="98" y2="50" stroke="#0d9488" strokeWidth="2.6" />
            <text x="54" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">3. Kunci Ramping</text>
          </g>
        </svg>
      );

    case "fg-knot":
      return (
        <svg viewBox="0 0 360 118" className="w-full h-auto block" role="img" aria-label="Diagram langkah FG Knot">
          <g transform="translate(8,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="50" x2="94" y2="50" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M26 70 L78 30" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">1. Silang Lurus</text>
          </g>
          <g transform="translate(126,8)">
            <rect x="0" y="0" width="106" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="50" x2="94" y2="50" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M28 40 L38 60 L48 40 L58 60 L68 40 L78 60" stroke="#f59e0b" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
            <text x="53" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">2. Anyam Silang</text>
          </g>
          <g transform="translate(244,8)">
            <rect x="0" y="0" width="108" height="102" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="12" y1="50" x2="96" y2="50" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <rect x="30" y="45" width="46" height="10" rx="5" fill="#16a34a" stroke="#15803d" strokeWidth="1.5" />
            <text x="54" y="92" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600">3. Half Hitch</text>
          </g>
        </svg>
      );
  }
}
