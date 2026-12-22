"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/public-api";
import { formatDate } from "@/lib/public-api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function refreshCount() {
    try {
      const res = await getUnreadNotificationCount();
      setUnreadCount(res.unreadCount ?? 0);
    } catch {
      // silent for badge
    }
  }

  async function loadNotifications() {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyNotifications({ page: 1, limit: 10 });
      setItems(res.items ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => { void refreshCount(); }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (open) {
      void (async () => {
        await loadNotifications();
        await refreshCount();
      })();
    }
  }, [open]);

  async function handleMarkAll() {
    if (markingAll) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt ?? new Date().toISOString() })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to mark all as read.");
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleOpenNotification(n: AppNotification) {
    if (pendingId === n.id) return;
    setOpen(false);
    const productId = n.productId;
    if (!productId) {
      toast.error("This notification is missing product information.");
      return;
    }
    try {
      if (!n.isRead) {
        setPendingId(n.id);
        await markNotificationRead(n.id);
        setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true, readAt: x.readAt ?? new Date().toISOString() } : x)));
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // Still navigate to the product; unread state will refresh on next open.
    } finally {
      setPendingId((curr) => (curr === n.id ? null : curr));
    }
    router.push(`/products/${encodeURIComponent(productId)}`);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-xs">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] p-0 sm:w-[380px]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            <p className="text-xs text-muted-2">{unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}</p>
          </div>
          <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => void handleMarkAll()} disabled={markingAll || unreadCount === 0}>
            {markingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
            <span>Mark all read</span>
          </Button>
        </div>

        <div className="max-h-[360px] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading notifications...</span>
            </div>
          ) : null}
          {!loading && error ? (
            <div className="px-4 py-6 text-sm">
              <p className="font-medium text-foreground">Could not load notifications</p>
              <p className="mt-1 text-muted-2">{error}</p>
              <button type="button" className="mt-3 text-brand hover:underline" onClick={() => void loadNotifications()}>Try again</button>
            </div>
          ) : null}
          {!loading && !error && items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">No notifications yet</p>
              <p className="mt-1 text-xs text-muted-2">Product update notifications will appear here.</p>
            </div>
          ) : null}
          {!loading && !error && items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => void handleOpenNotification(n)}
              className={`block w-full border-b border-border/70 px-4 py-3 text-left transition-colors hover:bg-surface-muted/70 last:border-b-0 ${n.isRead ? "bg-surface" : "bg-brand-soft/20"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className={`text-sm ${n.isRead ? "font-medium text-foreground" : "font-semibold text-foreground"}`}>{n.title}</p>
                {!n.isRead ? <span className="mt-1 inline-flex h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" /> : null}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted">{n.message}</p>
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-2">
                <span className="truncate">{n.productName}</span>
                <span className="shrink-0">{formatDate(n.createdAt) || ""}</span>
              </div>
            </button>
          ))}
        </div>
        <div className="border-t border-border px-4 py-2">
          <Link href="/products" className="text-xs font-medium text-brand hover:text-brand-hover" onClick={() => setOpen(false)}>Browse products</Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
