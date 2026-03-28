import EPaperViewer from "@/components/news/EPaperViewer";
import { format } from "date-fns";
import Image from "next/image";
import { Calendar } from "lucide-react";
import { Suspense } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

function EPaperContent() {
  const today = new Date();

  return (
    <main className="max-w-[1000px] mx-auto px-6 py-16 space-y-12 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-ink dark:border-white pb-8">
        <div className="space-y-2">
          <h1 className="font-playfair text-5xl md:text-6xl font-black text-ink dark:text-white italic leading-none">E-Paper</h1>
          <div className="flex items-center gap-3 text-red font-black uppercase tracking-[0.2em] text-sm">
            <Calendar size={18} />
            {format(today, "EEEE, MMMM d, yyyy")}
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-gray dark:text-gray-lt uppercase tracking-widest">Digital Edition</p>
          <p className="text-sm font-bold text-ink dark:text-white">Chhindwara & MP Central</p>
        </div>
      </div>

      {/* Viewer */}
      <EPaperViewer />

      {/* Archive */}
      <div className="space-y-8 pt-8 border-t border-gray-lt/10 dark:border-white/5">
        <div className="flex items-center justify-between">
          <h2 className="font-playfair text-2xl font-black text-ink dark:text-white italic uppercase tracking-tight">Recent Editions</h2>
          <button className="text-[10px] font-black uppercase tracking-widest text-red hover:underline">View Archive →</button>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="space-y-3 group cursor-pointer">
              <div className="relative aspect-[1/1.414] bg-paper-warm dark:bg-[#1C1C1C] rounded border border-gray-lt/10 dark:border-white/5 overflow-hidden group-hover:shadow-lg transition-all group-hover:-translate-y-1">
                <Image src={`/images/epaper/thumb-${i+1}.jpg`} alt="Archive" fill className="object-cover grayscale group-hover:grayscale-0 transition-all" sizes="150px" />
                <div className="absolute inset-0 bg-ink/10 group-hover:bg-transparent transition-colors" />
              </div>
              <p className="text-[10px] font-bold text-gray dark:text-gray-lt text-center uppercase tracking-wider">
                {format(new Date(today.getTime() - (i + 1) * 24 * 60 * 60 * 1000), "MMM d, yyyy")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function EPaperPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}>
      <EPaperContent />
    </Suspense>
  );
}
