'use client';

import React from 'react';

export default function TickerTrack({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden flex-1 pl-5 group">
      <div className="flex whitespace-nowrap animate-[scroll-ticker_40s_linear_infinite] group-hover:[animation-play-state:paused]">
        {children}
      </div>
    </div>
  );
}
