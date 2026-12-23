"use client";

import * as React from "react";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type SidebarContextValue = {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  isMobile: boolean;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useDashboardSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useDashboardSidebar must be used within DashboardSidebarProvider");
  return ctx;
}

export function DashboardSidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const mql = window.matchMedia("(max-width: 1023px)");
    const onChange = () => {
      const mobile = mql.matches;
      setIsMobile(mobile);
      if (!mobile) setMobileOpen(false);
    };
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Lock page scroll while the mobile drawer is open and close it on Escape.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function DashboardSidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const context = useDashboardSidebar();
  const { collapsed, mobileOpen, setMobileOpen } = context;
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const drawerRef = React.useRef<HTMLElement | null>(null);
  const lastFocusedRef = React.useRef<HTMLElement | null>(null);

  // Move focus into the drawer when it opens, restore it when it closes,
  // and keep Tab focus inside the drawer while it is open.
  React.useEffect(() => {
    if (mobileOpen) {
      lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      closeButtonRef.current?.focus();
      return;
    }
    lastFocusedRef.current?.focus?.();
    lastFocusedRef.current = null;
  }, [mobileOpen]);

  function trapFocus(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const root = drawerRef.current;
    if (!root) return;
    const focusable = root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !root.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !root.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <aside
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "dg-sidebar hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border bg-surface transition-[width] duration-200 ease-out",
          collapsed ? "lg:w-[76px]" : "lg:w-[280px]",
          className,
        )}
      >
        {children}
      </aside>
      {/* Always rendered and controlled by CSS breakpoints, so browser zoom
          or a stale JS viewport value can never remove mobile navigation. */}
      <div
        className={cn("fixed inset-0 z-[90] lg:hidden", mobileOpen ? "" : "pointer-events-none")}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div
          className={cn("absolute inset-0 bg-slate-900/30 transition-opacity duration-200 dark:bg-black/55", mobileOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          ref={drawerRef}
          onKeyDown={trapFocus}
          className={cn(
            "dg-sidebar absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col border-r border-border bg-surface shadow-xl transition-transform duration-200 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <div className="flex items-center justify-end p-3 border-b border-border">
            <Button ref={closeButtonRef} variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <SidebarContext.Provider value={{ ...context, isMobile: true, collapsed: false }}>
            {children}
          </SidebarContext.Provider>
        </aside>
      </div>
    </>
  );
}

export function DashboardSidebarHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("border-b border-border px-4 py-4", className)}>{children}</div>;
}
export function DashboardSidebarContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex-1 overflow-y-auto overscroll-contain px-3 py-3", className)}>{children}</div>;
}
export function DashboardSidebarFooter({ className, children }: { className?: string; children: React.ReactNode }) {
  const { collapsed, isMobile } = useDashboardSidebar();
  if (collapsed && !isMobile) return <div className={cn("border-t border-border px-2 py-3", className)}><div className="flex justify-center"><span className="h-2 w-2 rounded-full bg-emerald-500" title="Signed in" /></div></div>;
  return <div className={cn("border-t border-border px-4 py-4", className)}>{children}</div>;
}

export function DashboardSidebarTrigger({ className }: { className?: string }) {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useDashboardSidebar();
  return (
    <>
      <div className="shrink-0 lg:hidden">
        <Button variant="outline" size="sm" className={cn("gap-2", className)} onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu" aria-expanded={mobileOpen}>
          <PanelLeftOpen className="h-4 w-4" />
          <span>Menu</span>
        </Button>
      </div>
      <div className="hidden shrink-0 lg:block">
        <Button
          variant="outline"
          size="icon"
          className={className}
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>
    </>
  );
}

export function DashboardSidebarInset({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("min-w-0 flex-1", className)}>{children}</div>;
}

export type DashboardNavItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
};

export function DashboardSidebarGroupLabel({ children }: { children: React.ReactNode }) {
  const { collapsed, isMobile } = useDashboardSidebar();
  if (collapsed && !isMobile) return <div className="my-2 h-px bg-border mx-2" aria-hidden="true" />;
  return <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-2">{children}</p>;
}

export function DashboardSidebarNav({
  items,
  activeId,
  onSelect,
}: {
  items: DashboardNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const { collapsed, isMobile, setMobileOpen } = useDashboardSidebar();
  return (
    <nav className="space-y-1" aria-label="Dashboard sections">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeId === item.id;
        const showLabel = !collapsed || isMobile;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => { onSelect(item.id); if (isMobile) setMobileOpen(false); }}
            title={collapsed && !isMobile ? item.label : undefined}
            className={cn(
              "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-brand-soft text-brand-ink dark:text-brand"
                : "text-muted hover:bg-surface-muted hover:text-foreground",
              collapsed && !isMobile ? "justify-center px-0" : "",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className={cn("h-4.5 w-4.5 shrink-0", active ? "text-brand" : "text-muted-2 group-hover:text-foreground")} aria-hidden="true" />
            {showLabel ? <span className="truncate">{item.label}</span> : <span className="sr-only">{item.label}</span>}
            {showLabel && item.badge !== undefined ? (
              <span className="ml-auto rounded-full bg-surface-muted px-2 py-0.5 text-[11px] text-muted">{item.badge}</span>
            ) : null}
            {active ? <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </nav>
  );
}

export function DashboardBrand({ subtitle }: { subtitle: string }) {
  const { collapsed, isMobile } = useDashboardSidebar();
  const compact = collapsed && !isMobile;
  if (compact) {
    return (
      <div className="flex items-center justify-center py-0.5" title={`PixelMart - ${subtitle}`}>
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-xs">P</div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-xs">P</div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">PixelMart</p>
        <p className="truncate text-xs text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

