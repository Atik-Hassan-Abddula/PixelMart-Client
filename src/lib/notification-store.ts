"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  ApiError,
  deleteNotification,
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/public-api";

export type NotificationActionResult = { ok: true } | { ok: false; message: string };

export type NotificationStoreState = {
  ownerId: string | null;
  unreadCount: number;
  items: AppNotification[];
  total: number;
  page: number;
  totalPages: number;
  listLoaded: boolean;
  loadingList: boolean;
  loadingMore: boolean;
  loadError: string | null;
  loadMoreError: string | null;
  markingAll: boolean;
  pending: Record<string, "read" | "delete">;
};

export const NOTIFICATION_PAGE_SIZE = 20;
export const NOTIFICATION_POLL_INTERVAL_MS = 25_000;

const INITIAL_STATE: NotificationStoreState = {
  ownerId: null,
  unreadCount: 0,
  items: [],
  total: 0,
  page: 1,
  totalPages: 1,
  listLoaded: false,
  loadingList: false,
  loadingMore: false,
  loadError: null,
  loadMoreError: null,
  markingAll: false,
  pending: {},
};

function createStateForOwner(ownerId: string | null): NotificationStoreState {
  if (!ownerId) return INITIAL_STATE;
  return { ...INITIAL_STATE, ownerId };
}

// ---------------------------------------------------------------------------
// Module-level store (shared by every mounted NotificationBell instance)
// ---------------------------------------------------------------------------

let state: NotificationStoreState = INITIAL_STATE;
const listeners = new Set<() => void>();

let activeOwnerId: string | null = null;
let subscriberCount = 0;
let panelOpenCount = 0;
let sessionSeq = 0;
let localMutationVersion = 0;
let pollTimer: number | null = null;
let globalListenersAttached = false;

// Each in-flight guard stores the session it belongs to so a response from a
// previous session (logout / account switch) can never clear a newer request.
let countReqSession: number | null = null;
let firstPageReqSession: number | null = null;
let loadMoreReqSession: number | null = null;

function emit(): void {
  for (const listener of listeners) listener();
}

function updateState(updater: (prev: NotificationStoreState) => NotificationStoreState): void {
  const next = updater(state);
  if (next === state) return;
  state = next;
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): NotificationStoreState {
  return state;
}

function getServerSnapshot(): NotificationStoreState {
  return INITIAL_STATE;
}

function resetInFlight(): void {
  countReqSession = null;
  firstPageReqSession = null;
  loadMoreReqSession = null;
}

function isDocumentVisible(): boolean {
  if (typeof document === "undefined") return false;
  return document.visibilityState === "visible";
}

function startPolling(): void {
  if (pollTimer !== null || typeof window === "undefined") return;
  pollTimer = window.setInterval(() => {
    void pollTick(false);
  }, NOTIFICATION_POLL_INTERVAL_MS);
}

function stopPolling(): void {
  if (pollTimer === null) return;
  clearInterval(pollTimer);
  pollTimer = null;
}

function handleVisibilityChange(): void {
  if (!activeOwnerId || subscriberCount === 0) return;
  if (isDocumentVisible()) {
    startPolling();
    void pollTick(true);
  } else {
    stopPolling();
  }
}

function handleOnline(): void {
  if (!activeOwnerId || subscriberCount === 0) return;
  if (isDocumentVisible()) {
    void pollTick(true);
  } else {
    // Hidden tab: refresh the unread badge silently; the list refreshes when visible again.
    void refreshUnreadCount();
  }
}

function ensureGlobalListeners(): void {
  if (globalListenersAttached || typeof document === "undefined" || typeof window === "undefined") return;
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("online", handleOnline);
  globalListenersAttached = true;
}

function detachGlobalListeners(): void {
  if (!globalListenersAttached || typeof document === "undefined" || typeof window === "undefined") return;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener("online", handleOnline);
  globalListenersAttached = false;
}

function switchOwner(ownerId: string): void {
  sessionSeq += 1;
  localMutationVersion += 1;
  resetInFlight();
  panelOpenCount = 0;
  activeOwnerId = ownerId;
  state = createStateForOwner(ownerId);
  emit();
  ensureGlobalListeners();
  if (isDocumentVisible()) {
    startPolling();
  } else {
    stopPolling();
  }
  void refreshUnreadCount();
}

function teardownStore(): void {
  sessionSeq += 1;
  localMutationVersion += 1;
  resetInFlight();
  panelOpenCount = 0;
  activeOwnerId = null;
  stopPolling();
  detachGlobalListeners();
  state = INITIAL_STATE;
  emit();
}

function acquireStore(ownerId: string): void {
  subscriberCount += 1;
  if (activeOwnerId !== ownerId) {
    switchOwner(ownerId);
  }
}

function releaseStore(): void {
  subscriberCount = Math.max(0, subscriberCount - 1);
  if (subscriberCount === 0) {
    teardownStore();
  }
}

async function pollTick(force: boolean): Promise<void> {
  if (!activeOwnerId) return;
  if (!force && !isDocumentVisible()) return;

  void refreshUnreadCount();

  // While the panel is open on the first page, keep the visible list fresh too.
  if (
    panelOpenCount > 0 &&
    state.page <= 1 &&
    loadMoreReqSession !== sessionSeq &&
    (state.listLoaded || state.loadError !== null)
  ) {
    void loadFirstPage({ silent: true });
  }
}

export function useNotificationStore(ownerId: string | null): NotificationStoreState {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!ownerId) return;
    acquireStore(ownerId);
    return () => {
      releaseStore();
    };
  }, [ownerId]);

  if (!ownerId) return INITIAL_STATE;
  return snapshot.ownerId === ownerId ? snapshot : INITIAL_STATE;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function refreshUnreadCount(): Promise<void> {
  const ownerId = activeOwnerId;
  if (!ownerId) return;
  const session = sessionSeq;
  if (countReqSession === session) return;
  countReqSession = session;
  const versionAtStart = localMutationVersion;
  let stale = false;

  try {
    const res = await getUnreadNotificationCount();
    if (session !== sessionSeq || activeOwnerId !== ownerId) return;
    const next = Math.max(0, Number(res?.unreadCount ?? 0));
    if (!Number.isFinite(next)) return;
    if (versionAtStart !== localMutationVersion) {
      // A local read/delete happened while this request was in flight. Re-fetch
      // instead of overwriting the optimistic local unread count with stale data.
      stale = true;
      return;
    }
    if (next !== state.unreadCount) {
      updateState((prev) => (prev.unreadCount === next ? prev : { ...prev, unreadCount: next }));
    }
  } catch {
    // Background count refreshes are silent; the badge keeps its last known value.
  } finally {
    if (countReqSession === session) countReqSession = null;
    if (stale && session === sessionSeq && activeOwnerId) {
      void refreshUnreadCount();
    }
  }
}

export async function loadFirstPage(options: { silent?: boolean; retryCount?: number } = {}): Promise<void> {
  const ownerId = activeOwnerId;
  if (!ownerId) return;
  const session = sessionSeq;
  if (firstPageReqSession === session) return;
  firstPageReqSession = session;

  const silent = options.silent === true;
  const retryCount = options.retryCount ?? 0;
  const versionAtStart = localMutationVersion;
  let stale = false;

  if (!silent) {
    updateState((prev) => ({ ...prev, loadingList: true, loadError: null }));
  }

  try {
    const res = await getMyNotifications({ page: 1, limit: NOTIFICATION_PAGE_SIZE });
    if (session !== sessionSeq || activeOwnerId !== ownerId) return;
    if (versionAtStart !== localMutationVersion) {
      stale = true;
      return;
    }

    const items = Array.isArray(res?.items) ? res.items : [];
    const total = typeof res?.total === "number" ? res.total : items.length;
    const page = typeof res?.page === "number" && res.page > 0 ? res.page : 1;
    const totalPages = Math.max(1, typeof res?.totalPages === "number" ? res.totalPages : 1);

    updateState((prev) => ({
      ...prev,
      items,
      total,
      page,
      totalPages,
      listLoaded: true,
      loadingList: false,
      loadError: null,
      loadMoreError: null,
    }));
  } catch (e: unknown) {
    if (session !== sessionSeq || activeOwnerId !== ownerId) return;
    if (!silent) {
      const message = e instanceof Error && e.message ? e.message : "Failed to load notifications.";
      updateState((prev) => ({ ...prev, loadingList: false, loadError: message }));
    }
    // Silent refreshes keep showing the last loaded list.
  } finally {
    if (firstPageReqSession === session) firstPageReqSession = null;
    if (stale && session === sessionSeq && activeOwnerId) {
      if (retryCount < 2) {
        void loadFirstPage({ silent, retryCount: retryCount + 1 });
      } else if (!silent) {
        updateState((prev) => ({ ...prev, loadingList: false }));
      }
    }
  }
}

export async function loadMoreNotifications(): Promise<void> {
  const ownerId = activeOwnerId;
  if (!ownerId) return;
  const session = sessionSeq;
  if (loadMoreReqSession === session || firstPageReqSession === session) return;
  if (!state.listLoaded || state.page >= state.totalPages) return;

  const basePage = state.page;
  const nextPage = basePage + 1;
  loadMoreReqSession = session;
  updateState((prev) => ({ ...prev, loadingMore: true, loadMoreError: null }));

  try {
    const res = await getMyNotifications({ page: nextPage, limit: NOTIFICATION_PAGE_SIZE });
    if (session !== sessionSeq || activeOwnerId !== ownerId) return;
    if (state.page !== basePage) {
      // The list was refreshed to a different page while this request was in flight.
      updateState((prev) => ({ ...prev, loadingMore: false }));
      return;
    }

    const incoming = Array.isArray(res?.items) ? res.items : [];
    const total = typeof res?.total === "number" ? res.total : state.total;
    const page = typeof res?.page === "number" && res.page > 0 ? res.page : nextPage;
    const totalPages = Math.max(1, typeof res?.totalPages === "number" ? res.totalPages : state.totalPages);

    updateState((prev) => {
      if (prev.page !== basePage) return { ...prev, loadingMore: false };
      const seen = new Set(prev.items.map((item) => item.id));
      const appended = incoming.filter((item) => !seen.has(item.id));
      return {
        ...prev,
        items: [...prev.items, ...appended],
        total,
        page,
        totalPages,
        loadingMore: false,
        loadMoreError: null,
      };
    });
  } catch (e: unknown) {
    if (session !== sessionSeq || activeOwnerId !== ownerId) return;
    const message = e instanceof Error && e.message ? e.message : "Failed to load more notifications.";
    updateState((prev) => ({ ...prev, loadingMore: false, loadMoreError: message }));
  } finally {
    if (loadMoreReqSession === session) loadMoreReqSession = null;
  }
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

function clearPending(id: string): void {
  updateState((prev) => {
    if (!(id in prev.pending)) return prev;
    const pending = { ...prev.pending };
    delete pending[id];
    return { ...prev, pending };
  });
}

function applyLocalDelete(id: string): void {
  localMutationVersion += 1;
  updateState((prev) => {
    const removed = prev.items.find((item) => item.id === id);
    const items = removed ? prev.items.filter((item) => item.id !== id) : prev.items;
    const pending = { ...prev.pending };
    delete pending[id];
    const total = removed ? Math.max(0, prev.total - 1) : prev.total;
    const unreadCount = removed && !removed.isRead ? Math.max(0, prev.unreadCount - 1) : prev.unreadCount;
    return { ...prev, items, total, unreadCount, pending };
  });
}

export async function markNotificationAsReadAction(id: string): Promise<NotificationActionResult> {
  const ownerId = activeOwnerId;
  if (!ownerId) return { ok: false, message: "Please sign in again to update notifications." };

  const existing = state.items.find((item) => item.id === id);
  if (existing?.isRead) return { ok: true };
  if (state.pending[id]) return { ok: false, message: "Please wait for the current action to finish." };

  updateState((prev) => ({ ...prev, pending: { ...prev.pending, [id]: "read" } }));
  const session = sessionSeq;

  try {
    const updated = await markNotificationRead(id);
    if (session !== sessionSeq || activeOwnerId !== ownerId) return { ok: true };

    localMutationVersion += 1;
    const now = new Date().toISOString();
    const readAt =
      updated && typeof updated === "object" && typeof updated.readAt === "string" && updated.readAt
        ? updated.readAt
        : now;

    updateState((prev) => {
      let wasUnread = false;
      const items = prev.items.map((item) => {
        if (item.id !== id) return item;
        if (!item.isRead) wasUnread = true;
        return { ...item, isRead: true, readAt: item.readAt ?? readAt };
      });
      const pending = { ...prev.pending };
      delete pending[id];
      return {
        ...prev,
        items,
        unreadCount: wasUnread ? Math.max(0, prev.unreadCount - 1) : prev.unreadCount,
        pending,
      };
    });
    return { ok: true };
  } catch (e: unknown) {
    if (session === sessionSeq && activeOwnerId === ownerId) clearPending(id);
    const message = e instanceof Error && e.message ? e.message : "Failed to mark notification as read.";
    return { ok: false, message };
  }
}

export async function markAllNotificationsAsReadAction(): Promise<NotificationActionResult> {
  const ownerId = activeOwnerId;
  if (!ownerId) return { ok: false, message: "Please sign in again to update notifications." };
  if (state.markingAll) return { ok: true };
  if (state.unreadCount === 0 && !state.items.some((item) => !item.isRead)) return { ok: true };

  updateState((prev) => ({ ...prev, markingAll: true }));
  const session = sessionSeq;

  try {
    await markAllNotificationsRead();
    if (session !== sessionSeq || activeOwnerId !== ownerId) return { ok: true };

    localMutationVersion += 1;
    const now = new Date().toISOString();
    updateState((prev) => ({
      ...prev,
      markingAll: false,
      unreadCount: 0,
      items: prev.items.map((item) =>
        item.isRead ? item : { ...item, isRead: true, readAt: item.readAt ?? now },
      ),
    }));
    return { ok: true };
  } catch (e: unknown) {
    if (session === sessionSeq && activeOwnerId === ownerId) {
      updateState((prev) => ({ ...prev, markingAll: false }));
    }
    const message = e instanceof Error && e.message ? e.message : "Failed to mark all notifications as read.";
    return { ok: false, message };
  }
}

export async function deleteNotificationAction(id: string): Promise<NotificationActionResult> {
  const ownerId = activeOwnerId;
  if (!ownerId) return { ok: false, message: "Please sign in again to update notifications." };
  if (state.pending[id]) return { ok: false, message: "Please wait for the current action to finish." };

  updateState((prev) => ({ ...prev, pending: { ...prev.pending, [id]: "delete" } }));
  const session = sessionSeq;

  try {
    await deleteNotification(id);
    if (session !== sessionSeq || activeOwnerId !== ownerId) return { ok: true };
    applyLocalDelete(id);
    if (state.listLoaded && state.items.length === 0 && state.page > 1) {
      // The current page became empty after deleting its last item; fall back to the first page.
      void loadFirstPage({ silent: true });
    }
    return { ok: true };
  } catch (e: unknown) {
    const isNotFound = e instanceof ApiError && e.status === 404;
    if (session !== sessionSeq || activeOwnerId !== ownerId) {
      return isNotFound ? { ok: true } : { ok: false, message: "Your session changed. Please try again." };
    }
    if (isNotFound) {
      // Already deleted elsewhere: treat as success and drop the stale row locally.
      applyLocalDelete(id);
      return { ok: true };
    }
    clearPending(id);
    const message = e instanceof Error && e.message ? e.message : "Failed to delete notification.";
    return { ok: false, message };
  }
}

// ---------------------------------------------------------------------------
// Panel lifecycle
// ---------------------------------------------------------------------------

/**
 * Called while the notification panel is open. Opening refreshes page 1 and the
 * unread count; the returned cleanup releases the panel hold. Poll ticks refresh
 * the visible list only while at least one panel is open on the first page.
 */
export function registerNotificationPanelOpen(): () => void {
  panelOpenCount += 1;
  if (panelOpenCount === 1 && activeOwnerId) {
    void refreshUnreadCount();
    if (state.listLoaded) {
      void loadFirstPage({ silent: true });
    } else {
      void loadFirstPage({ silent: false });
    }
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    panelOpenCount = Math.max(0, panelOpenCount - 1);
  };
}
