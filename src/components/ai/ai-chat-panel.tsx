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
        className={`absolute inset-x-0 bottom-0 top-[calc(env(safe-area-inset-top)+4rem)] flex min-h-0 max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-2xl transition-all duration-200 ease-out pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] sm:right-[max(1.25rem,env(safe-area-inset-right))] sm:top-auto sm:h-[min(720px,calc(100dvh-11.75rem))] sm:max-h-none sm:w-[min(920px,calc(100vw-2.5rem))] sm:rounded-2xl sm:pb-0 ${isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-[0.98] opacity-0 sm:translate-y-3"}`}
      >
        <div className="min-h-0 flex-1 overflow-hidden">
          <AiChat variant="panel" onClose={closeChat} />
        </div>
      </div>
    </div>
  );
}
