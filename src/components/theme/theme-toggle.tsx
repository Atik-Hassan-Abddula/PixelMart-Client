"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      className={cn(
        "group relative inline-flex h-10 w-[74px] shrink-0 items-center rounded-full border border-border bg-surface-muted/90 p-1 shadow-xs transition-colors duration-300 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "dark:border-[#3a4b66] dark:bg-[#1a263a]",
        className
      )}
      aria-label={mounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle color theme"}
      title={mounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle color theme"}
    >
      <span className="sr-only">{mounted ? (isDark ? "Dark mode enabled" : "Light mode enabled") : "Theme toggle"}</span>

      {/* Track icons */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-2.5">
        <Sun
          className={cn(
            "h-3.5 w-3.5 transition-colors duration-300",
            isDark ? "text-slate-500" : "text-amber-500"
          )}
          aria-hidden="true"
        />
        <Moon
          className={cn(
            "h-3.5 w-3.5 transition-colors duration-300",
            isDark ? "text-blue-200" : "text-slate-400"
          )}
          aria-hidden="true"
        />
      </span>

      {/* Sliding thumb */}
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition-all duration-300 ease-out",
          isDark
            ? "translate-x-[34px] border-[#4b5f7d] bg-[#24324a] text-blue-100 shadow-[0_0_0_1px_rgba(91,140,255,0.12),0_6px_14px_rgba(0,0,0,0.28)]"
            : "translate-x-0 border-amber-200/80 bg-white text-amber-500 shadow-[0_0_0_1px_rgba(251,191,36,0.10),0_4px_10px_rgba(15,23,42,0.10)]"
        )}
      >
        {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
