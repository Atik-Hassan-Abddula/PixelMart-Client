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
      onClick={toggleTheme}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      aria-label={mounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
      title={mounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
    >
      {/* Render both icons in a stable way; CSS/opacity avoids hydration mismatch */}
      <Sun className={cn("h-[18px] w-[18px]", mounted && isDark ? "hidden" : "block")} aria-hidden="true" />
      <Moon className={cn("h-[18px] w-[18px]", mounted && isDark ? "block" : "hidden")} aria-hidden="true" />
      <span className="sr-only">{mounted ? (isDark ? "Dark mode" : "Light mode") : "Theme"}</span>
    </button>
  );
}
