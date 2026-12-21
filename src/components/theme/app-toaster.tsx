"use client";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { useTheme } from "@/components/theme/theme-provider";

export function AppToaster() {
  const { theme, mounted } = useTheme();
  return <SonnerToaster theme={mounted ? theme : "system"} />;
}
