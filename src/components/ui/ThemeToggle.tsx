"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-full bg-paper-warm/50 animate-pulse" />
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2.5 rounded-full bg-paper-warm hover:bg-paper-warm/80 dark:bg-white/5 dark:hover:bg-white/10 transition-all group border border-gray-lt/10 dark:border-white/5"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun size={18} className="text-gold transition-transform duration-500 rotate-0" />
      ) : (
        <Moon size={18} className="text-gray-lt group-hover:text-red transition-all duration-500 -rotate-12" />
      )}
    </button>
  );
}
