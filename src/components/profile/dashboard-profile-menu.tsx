"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, UserCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuthSession } from "@/hooks/use-auth-session";
import { cn } from "@/lib/utils";

export function DashboardProfileMenu() {
  const { user } = useAuthSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);

  if (!user) return null;


  async function handleLogout() {
    try {
      await authClient.signOut();
      toast.success("Signed out successfully.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out.");
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-3 rounded-full border border-border bg-surface px-2 py-1.5 pr-3 shadow-xs transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
      >
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-muted">
          <UserCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-[140px] truncate text-sm font-medium text-foreground">{user.name}</span>
          <span className="block text-[11px] text-muted-2">{user.role}</span>
        </span>
      </button>

      {open ? (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-border bg-surface p-2 shadow-lg">
          <div className="flex items-center gap-3 rounded-xl px-3 py-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted">
              <UserCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <p className="mt-1 text-[11px] font-medium text-muted-2">{user.role}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-border" />
          <Link href="/dashboard/profile" role="menuitem" onClick={() => setOpen(false)} className={cn("flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground hover:bg-surface-muted")}>
            <UserCircle2 className="h-4 w-4 text-muted-2" /> My Profile
          </Link>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); void handleLogout(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground hover:bg-surface-muted">
            <LogOut className="h-4 w-4 text-muted-2" /> Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
