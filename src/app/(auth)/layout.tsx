import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper dark:bg-[#0E0E0E] flex items-center justify-center p-6 transition-colors duration-300">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-ink dark:text-white uppercase tracking-tighter">
            Map<span className="text-red">My</span>Times
          </h2>
          <p className="text-gray dark:text-white/50 text-sm mt-2 font-medium">NEWSROOM ACCESS</p>
        </div>
        <div className="bg-white dark:bg-[#1C1C1C] rounded-3xl p-8 border border-gray-lt/10 dark:border-white/10 shadow-xl shadow-ink/5 transition-colors duration-300">
          {children}
        </div>
      </div>
    </div>
  );
}
