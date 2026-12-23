"use client";

import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { useAiChatPanel } from "@/components/ai/ai-chat-provider";

export function AiFloatingButton() {
  const pathname = usePathname();
  const { isOpen, toggleChat } = useAiChatPanel();
  if (pathname === "/chat") return null;

  return (
    <button
      type="button"
      onClick={toggleChat}
      aria-label={isOpen ? "Close PixelMart AI Shopping Assistant" : "Open PixelMart AI Shopping Assistant"}
      aria-expanded={isOpen}
      aria-controls="pixelmart-ai-chat-panel"
      aria-haspopup="dialog"
      className={[
        "group fixed z-40 inline-flex items-center justify-center rounded-full border border-white/25 text-white",
        "bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))]",
        "sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-[max(1.25rem,env(safe-area-inset-right))]",
        "bg-[linear-gradient(135deg,#2563eb_0%,#6366f1_50%,#a855f7_100%)]",
        "shadow-[0_18px_38px_-12px_rgba(79,70,229,0.65),0_4px_12px_-4px_rgba(168,85,247,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]",
        "transition-all duration-200 ease-out hover:-translate-y-0.5",
        "hover:shadow-[0_24px_48px_-12px_rgba(79,70,229,0.7),0_6px_16px_-4px_rgba(168,85,247,0.5),inset_0_1px_0_rgba(255,255,255,0.4)]",
        "active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "h-12 w-12 sm:h-11 sm:w-auto sm:gap-2.5 sm:px-5",
      ].join(" ")}
    >
      <span className="relative inline-flex h-5 w-5 items-center justify-center">
        <Sparkles
          className={`absolute h-5 w-5 transition-all duration-200 ${isOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
          aria-hidden="true"
        />
        <X
          className={`absolute h-5 w-5 transition-all duration-200 ${isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`}
          aria-hidden="true"
        />
      </span>
      <span className="hidden text-sm font-semibold tracking-tight sm:inline">{isOpen ? "Close AI" : "AI Assistant"}</span>
      {!isOpen ? (
        <span className="pointer-events-none absolute right-0.5 top-0.5" aria-hidden="true">
          <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-sky-300 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-sky-200 ring-2 ring-indigo-500" />
        </span>
      ) : null}
    </button>
  );
}
