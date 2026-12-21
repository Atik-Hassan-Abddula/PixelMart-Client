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
  const { collapsed, mobileOpen, setMobileOpen, isMobile } = useDashboardSidebar();

  const desktop = (
    <aside
      data-collapsed={collapsed ? "true" : "false"}
      className={cn(
        "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border bg-surface transition-[width] duration-200 ease-out",
        collapsed ? "lg:w-[76px]" : "lg:w-[280px]",
        className,
      )}
    >
      {children}
    </aside>
  );

  return (
    <>
      {desktop}
      {isMobile ? (
        <div className={cn("fixed inset-0 z-[90] lg:hidden", mobileOpen ? "" : "pointer-events-none")} aria-hidden={!mobileOpen}>
          <div
            className={cn("absolute inset-0 bg-black/45 transition-opacity duration-200", mobileOpen ? "opacity-100" : "opacity-0")}
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={cn(
              "absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col border-r border-border bg-surface shadow-xl transition-transform duration-200 ease-out",
              mobileOpen ? "translate-x-0" : "-translate-x-full",
            )}
            aria-label="Dashboard navigation"
          >
            <div className="flex items-center justify-end p-3 border-b border-border">
              <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {children}
          </aside>
        </div>
      ) : null}
    </>
  );
}

export function DashboardSidebarHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("border-b border-border px-4 py-4", className)}>{children}</div>;
}
export function DashboardSidebarContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex-1 overflow-y-auto px-3 py-3", className)}>{children}</div>;
}
export function DashboardSidebarFooter({ className, children }: { className?: string; children: React.ReactNode }) {
  const { collapsed, isMobile } = useDashboardSidebar();
  if (collapsed && !isMobile) return <div className={cn("border-t border-border px-2 py-3", className)}><div className="flex justify-center"><span className="h-2 w-2 rounded-full bg-emerald-500" title="Signed in" /></div></div>;
  return <div className={cn("border-t border-border px-4 py-4", className)}>{children}</div>;
}

export function DashboardSidebarTrigger({ className }: { className?: string }) {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile } = useDashboardSidebar();
  if (isMobile) {
    return (
      <Button variant="outline" size="sm" className={cn("gap-2", className)} onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu" aria-expanded={mobileOpen}>
        <PanelLeftOpen className="h-4 w-4" />
        <span>Menu</span>
      </Button>
    );
  }
  return (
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

