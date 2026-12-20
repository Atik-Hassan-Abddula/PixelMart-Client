"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot } from "lucide-react";

export function AiFloatingButton() {
  const pathname = usePathname();
  if (pathname === "/chat") return null;
  return (
    <Link
      href="/chat"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      aria-label="Open AI assistant"
    >
      <Bot className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">AI Assistant</span>
    </Link>
  );
}
