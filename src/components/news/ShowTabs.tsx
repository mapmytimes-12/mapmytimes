"use client";

import { useState } from "react";
import clsx from "clsx";

interface ShowTabsProps {
  episodes: React.ReactNode;
  about: React.ReactNode;
  schedule: React.ReactNode;
}

export default function ShowTabs({ episodes, about, schedule }: ShowTabsProps) {
  const [activeTab, setActiveTab] = useState<'episodes' | 'about' | 'schedule'>('episodes');

  const tabs = [
    { id: 'episodes', label: 'Latest Episodes' },
    { id: 'about', label: 'About the Show' },
    { id: 'schedule', label: 'Schedule' },
  ] as const;

  return (
    <div className="space-y-10">
      {/* Tab Switcher */}
      <div className="flex items-center gap-8 border-b border-gray-lt/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative",
              activeTab === tab.id ? "text-red" : "text-gray hover:text-ink"
            )}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red animate-in fade-in slide-in-from-left-2 duration-300" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'episodes' && episodes}
        {activeTab === 'about' && about}
        {activeTab === 'schedule' && schedule}
      </div>
    </div>
  );
}
