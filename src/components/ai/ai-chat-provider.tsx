"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type AiChatContextValue = {
  isOpen: boolean;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
};

const AiChatContext = createContext<AiChatContextValue | null>(null);

export function AiChatProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openChat = useCallback(() => setIsOpen(true), []);
  const closeChat = useCallback(() => setIsOpen(false), []);
  const toggleChat = useCallback(() => setIsOpen((v) => !v), []);
  const value = useMemo(() => ({ isOpen, openChat, closeChat, toggleChat }), [isOpen, openChat, closeChat, toggleChat]);
  return <AiChatContext.Provider value={value}>{children}</AiChatContext.Provider>;
}

export function useAiChatPanel() {
  const ctx = useContext(AiChatContext);
  if (!ctx) throw new Error("useAiChatPanel must be used within AiChatProvider");
  return ctx;
}
