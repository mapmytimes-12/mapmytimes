"use client";

import { useState } from "react";
import clsx from "clsx";

interface VerdictFilterProps {
  onFilterChange: (verdict: string | null) => void;
}

export default function VerdictFilter({ onFilterChange }: VerdictFilterProps) {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filters = [
    { id: 'TRUE', label: 'TRUE', color: 'bg-green-600' },
    { id: 'FALSE', label: 'FALSE', color: 'bg-red' },
    { id: 'MISLEADING', label: 'MISLEADING', color: 'bg-gold' },
    { id: 'UNVERIFIED', label: 'UNVERIFIED', color: 'bg-gray' },
  ];

  const handleFilter = (id: string | null) => {
    const newFilter = activeFilter === id ? null : id;
    setActiveFilter(newFilter);
    onFilterChange(newFilter);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => handleFilter(null)}
        className={clsx(
          "px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border-2 transition-all",
          activeFilter === null 
            ? "bg-ink text-paper border-ink" 
            : "bg-transparent text-gray border-gray-lt/20 hover:border-ink hover:text-ink"
        )}
      >
        ALL
      </button>
      {filters.map((f) => (
        <button
          key={f.id}
          onClick={() => handleFilter(f.id)}
          className={clsx(
            "px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border-2 transition-all flex items-center gap-2",
            activeFilter === f.id 
              ? `${f.color} text-paper border-transparent` 
              : "bg-transparent text-gray border-gray-lt/20 hover:border-gray-lt/40 hover:text-ink"
          )}
        >
          <span className={clsx("w-2 h-2 rounded-full", f.color, activeFilter === f.id ? "bg-paper" : "")} />
          {f.label}
        </button>
      ))}
    </div>
  );
}
