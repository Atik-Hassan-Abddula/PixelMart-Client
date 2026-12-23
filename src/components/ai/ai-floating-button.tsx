"use client";

import { usePathname } from "next/navigation";
import { Bot, X } from "lucide-react";
import { useAiChatPanel } from "@/components/ai/ai-chat-provider";

export function AiFloatingButton() {
  const pathname = usePathname();
  const { isOpen, toggleChat } = useAiChatPanel();
  if (pathname === "/chat") return null;

  return (
    <button
      type="button"
      onClick={toggleChat}
      className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 hidden max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-brand p-3 text-sm font-medium text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-[max(1.25rem,env(safe-area-inset-right))] sm:inline-flex sm:px-4 sm:py-3"
      aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
      aria-expanded={isOpen}
      aria-controls="pixelmart-ai-chat-panel"
      aria-haspopup="dialog"
    >
      <span className="relative inline-flex h-4 w-4 items-center justify-center">
        <Bot className={`absolute h-4 w-4 transition-all duration-200 ${isOpen ? "scale-75 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"}`} aria-hidden="true" />
        <X className={`absolute h-4 w-4 transition-all duration-200 ${isOpen ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-90 opacity-0"}`} aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">{isOpen ? "Close AI" : "AI Assistant"}</span>
      {!isOpen ? <span className="absolute -right-0.5 -top-0.5 inline-flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-60 motion-reduce:hidden" /><span className="relative inline-flex h-3 w-3 rounded-full bg-sky-200 ring-2 ring-brand" /></span> : null}
    </button>
  );
}
