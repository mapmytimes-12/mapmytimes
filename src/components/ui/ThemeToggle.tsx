"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="w-9 h-9 rounded-full border border-gray-200" />;
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="w-9 h-9 rounded-full border border-gray-200 dark:border-white/20 flex items-center justify-center hover:border-[#D9231B] transition-all bg-white dark:bg-[#1C1C1C]"
      aria-label="Toggle dark mode"
    >
      {theme === "dark" ? (
        <Sun size={16} className="text-[#C9A84C]" />
      ) : (
        <Moon size={16} className="text-[#6B6860]" />
      )}
    </button>
  );
}
