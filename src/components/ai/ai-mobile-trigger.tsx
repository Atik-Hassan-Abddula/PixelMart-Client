"use client";

import { Bot, Sparkles } from "lucide-react";
import { useAiChatPanel } from "@/components/ai/ai-chat-provider";

export function MobileAiChatTrigger() {
  const { openChat, isOpen } = useAiChatPanel();

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={openChat}
        className="flex w-full items-center justify-between gap-4 rounded-2xl border border-brand/15 bg-brand-soft/60 px-4 py-3.5 text-left shadow-xs transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        aria-label={isOpen ? "AI assistant is open" : "Open AI assistant"}
        aria-expanded={isOpen}
        aria-controls="pixelmart-ai-chat-panel"
        aria-haspopup="dialog"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Need help finding products?</p>
            <p className="mt-0.5 text-xs leading-5 text-muted">Chat with PixelMart AI for quick recommendations.</p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-brand ring-1 ring-brand/10">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Ask AI
        </span>
      </button>
    </div>
  );
}
