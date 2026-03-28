import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-ink uppercase tracking-tighter">
            Map<span className="text-red">My</span>Times
          </h2>
          <p className="text-gray text-sm mt-2 font-medium">NEWSROOM ACCESS</p>
        </div>
        <div className="bg-white rounded-3xl p-8 border border-gray-lt/10 shadow-xl shadow-ink/5">
          {children}
        </div>
      </div>
    </div>
  );
}
