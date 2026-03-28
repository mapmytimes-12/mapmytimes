"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";

export default function EPaperViewer() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 12;

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="bg-ink text-paper p-4 rounded-2xl flex flex-wrap items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-paper/10 rounded-xl p-1 border border-paper/10">
            <button 
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className="p-2 hover:bg-paper/10 rounded-lg transition-colors disabled:opacity-30"
              disabled={currentPage === 1}
            >
              <ChevronLeft size={20} />
            </button>
            <div className="px-4 text-xs font-black uppercase tracking-widest border-x border-paper/10">
              Page {currentPage} of {totalPages}
            </div>
            <button 
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              className="p-2 hover:bg-paper/10 rounded-lg transition-colors disabled:opacity-30"
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2.5 bg-paper/10 hover:bg-paper/20 rounded-xl transition-all border border-paper/5">
            <ZoomIn size={18} />
          </button>
          <button className="p-2.5 bg-paper/10 hover:bg-paper/20 rounded-xl transition-all border border-paper/5">
            <ZoomOut size={18} />
          </button>
          <button className="p-2.5 bg-paper/10 hover:bg-paper/20 rounded-xl transition-all border border-paper/5">
            <Maximize2 size={18} />
          </button>
          <div className="w-px h-8 bg-paper/10 mx-2" />
          <button className="flex items-center gap-2 bg-red hover:bg-red-dark text-paper px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-red/20">
            <Download size={16} /> Download PDF
          </button>
        </div>
      </div>

      {/* Page Display */}
      <div className="relative aspect-[1/1.414] w-full bg-paper shadow-2xl border-8 border-ink rounded-sm overflow-hidden group">
        <Image 
          src={`/images/epaper/page-${currentPage}.jpg`} 
          alt={`E-Paper Page ${currentPage}`}
          fill
          className="object-contain"
          priority
        />
        
        {/* Navigation Overlays */}
        <button 
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          className="absolute left-0 top-0 h-full w-20 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-gradient-to-r from-ink/20 to-transparent transition-opacity"
        >
          <div className="w-12 h-12 bg-paper rounded-full flex items-center justify-center text-ink shadow-xl">
            <ChevronLeft size={24} />
          </div>
        </button>
        <button 
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          className="absolute right-0 top-0 h-full w-20 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-gradient-to-l from-ink/20 to-transparent transition-opacity"
        >
          <div className="w-12 h-12 bg-paper rounded-full flex items-center justify-center text-ink shadow-xl">
            <ChevronRight size={24} />
          </div>
        </button>
      </div>
    </div>
  );
}
