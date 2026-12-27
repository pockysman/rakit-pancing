"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { COMPONENTS, GLOSSARY_COMPONENT_IDS } from "@/data/components";
import { KNOT_LIST } from "@/data/knots";
import { PartIcon } from "@/components/svg/PartIcon";
import { KnotDiagram } from "@/components/svg/KnotDiagram";

interface GlossaryViewProps {
  onBackToMap: () => void;
}

export function GlossaryView({ onBackToMap }: GlossaryViewProps) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const filteredIds = GLOSSARY_COMPONENT_IDS.filter((id) => {
    if (!normalized) return true;
    const comp = COMPONENTS[id];
    return (
      comp.name.toLowerCase().includes(normalized) ||
      comp.englishName.toLowerCase().includes(normalized) ||
      comp.description.toLowerCase().includes(normalized) ||
      comp.group.toLowerCase().includes(normalized)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 card-shadow">
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Glosarium Alat Pancing Pemula</h2>
          <p className="text-xs text-[var(--fg-muted)]">
            Kenali nama, bentuk, dan fungsi {GLOSSARY_COMPONENT_IDS.length} komponen pancing beserta 4 simpul wajib.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[var(--fg-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari alat..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs focus:outline-none focus:border-[var(--primary)]"
            />
          </label>
          <button
            type="button"
            onClick={onBackToMap}
            className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold cursor-pointer shrink-0"
          >
            ← Peta
          </button>
        </div>
      </div>

      {/* Component Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {filteredIds.map((id) => {
          const item = COMPONENTS[id];
          return (
            <div
              key={item.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5 card-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <PartIcon id={item.id} size={36} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold leading-snug">{item.name}</h3>
                  <p className="text-xs text-[var(--fg-muted)] truncate">{item.englishName}</p>
                </div>
              </div>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{item.description}</p>
              <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-medium">
                {item.group}
              </span>
            </div>
          );
        })}
        {filteredIds.length === 0 && (
          <div className="col-span-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-xs text-[var(--fg-muted)]">
            Tidak ada komponen yang cocok dengan pencarian &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>

      {/* 4 Mandatory Knots */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-bold">Panduan 4 Simpul Wajib Pemula</h3>
          <p className="text-xs text-[var(--fg-muted)]">
            Simpul-simpul utama yang dipakai pada 8 rangkaian kolam, sungai, laut, dan casting.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KNOT_LIST.map((knot) => (
            <div
              key={knot.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3 card-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold">{knot.name}</h4>
                  <p className="text-xs text-[var(--fg-muted)]">{knot.tagline}</p>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] font-semibold shrink-0">
                  {knot.difficulty}
                </span>
              </div>
              <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-2.5">
                <KnotDiagram id={knot.id} />
              </div>
              <p className="text-xs font-semibold text-[var(--primary)]">
                Cocok untuk: {knot.bestFor}
              </p>
              <ol className="text-xs text-[var(--fg-muted)] list-decimal pl-4 space-y-1 leading-relaxed">
                {knot.steps.map((step, idx) => (
                  <li key={idx} className="text-[var(--fg)]">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
