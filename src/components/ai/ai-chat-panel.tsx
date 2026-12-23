"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAiChatPanel } from "@/components/ai/ai-chat-provider";
import { AiChat } from "@/components/ai/ai-chat";

export function AiChatPanel() {
  const { isOpen, closeChat } = useAiChatPanel();
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeChat]);

  useEffect(() => {
    if (!isOpen || pathname === "/chat") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen, pathname]);

  // Don't show the floating panel on the full /chat page (it has the full page UI).
  if (pathname === "/chat") return null;

  return (
    <div
      id="pixelmart-ai-chat-panel"
      className={`fixed inset-0 z-[60] overflow-hidden transition-opacity duration-200 ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
    >
      <button
        type="button"
        aria-label="Close AI chat backdrop"
        onClick={closeChat}
        className={`absolute inset-0 bg-black/20 transition-opacity duration-200 sm:bg-black/10 ${isOpen ? "opacity-100" : "opacity-0"}`}
        tabIndex={isOpen ? 0 : -1}
      />
      <div
        role="dialog"
        aria-modal={isOpen}
        aria-label="PixelMart AI assistant"
        className={`absolute left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] mx-auto flex h-[60dvh] max-h-[calc(100dvh-6rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 w-auto max-w-[420px] origin-bottom flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl transition-all duration-200 ease-out md:bottom-[calc(env(safe-area-inset-bottom)+5rem)] md:left-auto md:right-[max(1.25rem,env(safe-area-inset-right))] md:mx-0 md:h-[min(520px,calc(100dvh-9rem))] md:max-h-none md:min-h-0 md:w-[min(400px,calc(100vw-2.5rem))] md:max-w-none lg:h-[min(540px,calc(100dvh-8.5rem))] ${isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-[0.98] opacity-0"}`}
      >
        <div className="min-h-0 flex-1 overflow-hidden">
          <AiChat variant="panel" onClose={closeChat} />
        </div>
      </div>
    </div>
  );
}
