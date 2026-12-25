"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, CheckCheck, Inbox, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/hooks/use-auth-session";
import {
  deleteNotificationAction,
  loadFirstPage,
  loadMoreNotifications,
  markAllNotificationsAsReadAction,
  markNotificationAsReadAction,
  refreshUnreadCount,
  registerNotificationPanelOpen,
  useNotificationStore,
} from "@/lib/notification-store";
import { formatDate, type AppNotification } from "@/lib/public-api";
import { cn } from "@/lib/utils";

const VIEWPORT_GUTTER = 8;
const POPOVER_MAX_WIDTH = 352;

type PopoverPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

function computePopoverPosition(triggerRect: DOMRect): PopoverPosition {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(POPOVER_MAX_WIDTH, Math.max(0, viewportWidth - VIEWPORT_GUTTER * 2));
  const maxLeft = Math.max(VIEWPORT_GUTTER, viewportWidth - width - VIEWPORT_GUTTER);
  const preferredLeft = triggerRect.right - width; // end-aligned to the trigger's right edge
  const left = Math.min(Math.max(VIEWPORT_GUTTER, preferredLeft), maxLeft);
  const top = Math.max(VIEWPORT_GUTTER, triggerRect.bottom + VIEWPORT_GUTTER);
  const maxHeight = Math.max(140, viewportHeight - top - VIEWPORT_GUTTER);
  return { top, left, width, maxHeight };
}

function isSafeRelativeDestination(value: string | null | undefined): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  if (trimmed.includes("\\")) return false;
  return true;
}

function resolveNotificationDestination(notification: AppNotification): string | null {
  if (isSafeRelativeDestination(notification.actionUrl)) {
    return notification.actionUrl.trim();
  }
  // Legacy product-update notifications created before actionUrl existed only had productId.
  if (notification.type === "PRODUCT_UPDATED" && typeof notification.productId === "string" && notification.productId.trim()) {
    return `/products/${encodeURIComponent(notification.productId.trim())}`;
  }
  return null;
}

function formatRelativeTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const timestamp = date.getTime();
  if (Number.isNaN(timestamp)) return "";
  const diff = Date.now() - timestamp;
  if (diff < 45_000) return "Just now";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value) || `${days}d ago`;
}

function formatFullTimestamp(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export function NotificationBell() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuthSession();
  const ownerId = user?.id ?? null;
  const store = useNotificationStore(ownerId);

  const [open, setOpen] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

  // Deriving open state from the pathname closes the panel on navigation without
  // needing a state update inside an effect.
  const isOpen = open && openPath === pathname && position !== null;

  const unreadInList = store.items.reduce((count, item) => (item.isRead ? count : count + 1), 0);
  const hasUnread = store.unreadCount > 0 || unreadInList > 0;
  const unreadLabelCount = Math.max(store.unreadCount, unreadInList);

  // Opening refreshes page 1 + the unread count; polling keeps them fresh while open.
  useEffect(() => {
    if (!isOpen) return;
    return registerNotificationPanelOpen();
  }, [isOpen, ownerId]);

  // Outside click, Escape, focus trap, and viewport re-measure while the panel is open.
  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    panel?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const container = panelRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) {
        event.preventDefault();
        container.focus();
        return;
      }
      const active = document.activeElement;
      const isOutsideOrContainer = active === container || !container.contains(active);
      if (event.shiftKey) {
        if (active === first || isOutsideOrContainer) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || isOutsideOrContainer) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleResize = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        // The trigger became hidden (for example after crossing the desktop/mobile breakpoint).
        setOpen(false);
        return;
      }
      setPosition(computePopoverPosition(rect));
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, [isOpen]);

  function handleTriggerClick() {
    if (isOpen) {
      setOpen(false);
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    setPosition(computePopoverPosition(trigger.getBoundingClientRect()));
    setOpenPath(pathname);
    setOpen(true);
  }

  async function handleMarkAll() {
    if (store.markingAll || !hasUnread) return;
    const result = await markAllNotificationsAsReadAction();
    if (result.ok) {
      toast.success("All notifications marked as read.");
    } else {
      toast.error(result.message);
    }
  }

  async function handleMarkRead(notification: AppNotification) {
    if (store.pending[notification.id]) return;
    const result = await markNotificationAsReadAction(notification.id);
    if (!result.ok) toast.error(result.message);
  }

  async function handleDelete(notification: AppNotification) {
    if (store.pending[notification.id]) return;
    const result = await deleteNotificationAction(notification.id);
    if (result.ok) {
      toast.success("Notification deleted.");
    } else {
      toast.error(result.message);
    }
  }

  async function handleActivate(notification: AppNotification) {
    if (store.pending[notification.id]) return;
    const destination = resolveNotificationDestination(notification);

    if (destination) {
      setOpen(false);
      if (!notification.isRead) {
        // Navigate immediately; the read receipt continues in the background and
        // the shared store updates the unread badge as soon as the server confirms.
        void markNotificationAsReadAction(notification.id).then((result) => {
          if (!result.ok) toast.error(result.message);
        });
      }
      router.push(destination);
      return;
    }

    if (!notification.isRead) {
      const result = await markNotificationAsReadAction(notification.id);
      if (!result.ok) toast.error(result.message);
    }
  }

  const retryInitialLoad = () => {
    void refreshUnreadCount();
    void loadFirstPage();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleTriggerClick}
        className={cn(
          "relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isOpen && "bg-surface-muted text-foreground",
        )}
        aria-label={store.unreadCount > 0 ? `Notifications, ${store.unreadCount} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {store.unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-xs"
          >
            {store.unreadCount > 99 ? "99+" : store.unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen && position
        ? createPortal(
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label="Notifications"
              tabIndex={-1}
              className="fixed z-[80] flex flex-col overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-xl outline-none"
              style={{
                top: position.top,
                left: position.left,
                width: position.width,
                maxHeight: position.maxHeight,
              }}
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">Notifications</p>
                  <p className="mt-0.5 text-xs text-muted-2" aria-live="polite">
                    {hasUnread ? `${unreadLabelCount} unread` : "You're all caught up"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0 px-2 text-xs"
                  onClick={() => void handleMarkAll()}
                  disabled={store.markingAll || !hasUnread}
                >
                  {store.markingAll ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Mark all read</span>
                </Button>
              </div>

              <div
                tabIndex={0}
                aria-label="Notification list"
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40"
              >
                {store.loadingList && store.items.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-muted" role="status">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Loading notifications...</span>
                  </div>
                ) : null}

                {!store.loadingList && store.loadError ? (
                  <div className="px-4 py-6 text-sm" role="alert">
                    <p className="font-medium text-foreground">Could not load notifications</p>
                    <p className="mt-1 break-words text-xs leading-5 text-muted-2">{store.loadError}</p>
                    <Button variant="outline" size="sm" className="mt-3 h-9" onClick={retryInitialLoad}>
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Try again
                    </Button>
                  </div>
                ) : null}

                {!store.loadingList && !store.loadError && store.listLoaded && store.items.length === 0 ? (
                  <div className="flex flex-col items-center px-6 py-10 text-center">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-muted-2">
                      <Inbox className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-foreground">No notifications yet</p>
                    <p className="mt-1 max-w-[16rem] text-xs leading-5 text-muted-2">
                      Updates about your orders, products, reviews, and account will appear here.
                    </p>
                  </div>
                ) : null}

                {!store.loadError && store.items.length > 0 ? (
                  <ul className="divide-y divide-border/70">
                    {store.items.map((notification) => {
                      const pendingAction = store.pending[notification.id];
                      const isPending = pendingAction !== undefined;
                      const relativeTime = formatRelativeTime(notification.createdAt);
                      const fullTime = formatFullTimestamp(notification.createdAt);
                      return (
                        <li
                          key={notification.id}
                          className={cn(
                            "flex items-stretch gap-0.5 transition-colors",
                            notification.isRead ? "bg-surface" : "bg-brand-soft/20",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => void handleActivate(notification)}
                            disabled={isPending}
                            className="min-w-0 flex-1 px-4 py-3 text-left transition-colors hover:bg-surface-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 disabled:opacity-70"
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={cn(
                                  "mt-1.5 inline-flex h-2 w-2 shrink-0 rounded-full",
                                  notification.isRead ? "bg-transparent" : "bg-brand",
                                )}
                                aria-hidden="true"
                              />
                              <div className="min-w-0 flex-1">
                                <p
                                  className={cn(
                                    "break-words text-sm text-foreground",
                                    notification.isRead ? "font-medium" : "font-semibold",
                                  )}
                                >
                                  {notification.title}
                                  {!notification.isRead ? <span className="sr-only"> (Unread)</span> : null}
                                </p>
                                <p className="mt-1 line-clamp-3 break-words text-xs leading-5 text-muted">
                                  {notification.message}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-muted-2">
                                  <span className="min-w-0 max-w-full truncate">{notification.productName ?? ""}</span>
                                  {relativeTime ? (
                                    <span className="shrink-0" title={fullTime}>
                                      {relativeTime}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-start gap-0.5 pr-1.5 pt-1.5">
                            {isPending ? (
                              <span
                                className="inline-flex h-9 w-9 items-center justify-center text-muted-2"
                                aria-live="polite"
                              >
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                <span className="sr-only">
                                  {pendingAction === "delete"
                                    ? "Deleting notification"
                                    : "Marking notification as read"}
                                </span>
                              </span>
                            ) : (
                              <>
                                {!notification.isRead ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleMarkRead(notification)}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    aria-label={`Mark "${notification.title}" as read`}
                                    title="Mark as read"
                                  >
                                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(notification)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  aria-label={`Delete "${notification.title}"`}
                                  title="Delete notification"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}

                {!store.loadError && store.listLoaded && store.page < store.totalPages ? (
                  <div className="space-y-2 border-t border-border/70 px-4 py-3">
                    {store.loadMoreError ? (
                      <p className="break-words text-xs leading-5 text-danger" role="alert">
                        {store.loadMoreError}
                      </p>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 w-full"
                      onClick={() => void loadMoreNotifications()}
                      disabled={store.loadingMore}
                    >
                      {store.loadingMore ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : null}
                      {store.loadingMore ? "Loading..." : store.loadMoreError ? "Try again" : "Load more"}
                    </Button>
                  </div>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-4 py-2.5">
                <Link
                  href="/products"
                  className="rounded-sm text-xs font-medium text-brand hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setOpen(false)}
                >
                  Browse products
                </Link>
                {store.total > 0 ? (
                  <span className="text-[11px] text-muted-2">
                    {store.items.length} of {store.total}
                  </span>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
