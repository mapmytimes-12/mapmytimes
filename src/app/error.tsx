"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-12">
        <h2 className="text-3xl font-black text-ink uppercase tracking-tighter">
          Map<span className="text-red">My</span>Times
        </h2>
      </div>

      <div className="relative mb-12">
        <h1 className="font-playfair text-[80px] sm:text-[100px] font-black text-paper-warm leading-none select-none"
            style={{ WebkitTextStroke: '2px #0E0E0E' }}>
          ERROR
        </h1>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-xl sm:text-2xl font-black text-ink bg-paper px-4 py-2 border-2 border-ink -rotate-2">
            SOMETHING WENT WRONG
          </p>
        </div>
      </div>

      <p className="text-gray mb-10 max-w-md mx-auto">
        An unexpected error occurred. Don't worry, our newsroom team is on it.
      </p>

      <div className="flex gap-4">
        <Button 
          onClick={() => reset()}
          className="!bg-red text-white h-12 px-8 font-black uppercase tracking-widest text-sm shadow-xl shadow-red/20 hover:scale-105 transition-transform"
        >
          Try Again
        </Button>
        <Button 
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="h-12 px-8 font-black uppercase tracking-widest text-sm"
        >
          Homepage
        </Button>
      </div>
    </div>
  );
}
