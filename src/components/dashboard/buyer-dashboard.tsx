"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, RotateCcw, Star } from "lucide-react";
import { DashboardBrand, DashboardSidebar, DashboardSidebarContent, DashboardSidebarFooter, DashboardSidebarGroupLabel, DashboardSidebarHeader, DashboardSidebarInset, DashboardSidebarNav, DashboardSidebarProvider, DashboardSidebarTrigger } from "@/components/ui/dashboard-shell";
import { authClient } from "@/lib/auth-client";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import {
  API_BASE_URL,
  ApiError as PublicApiError,
  createRefundRequest,
  getMyRefunds,
  type RefundRequest,
} from "@/lib/public-api";
import { EmptyStateCard, StatCard } from "@/components/dashboard/dashboard-ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PackageCheck, Wallet } from "lucide-react";
import {
  Download,
  LayoutDashboard,
  ShoppingBag,
  Store,
  UserCircle,
  UserCircle2,
} from "lucide-react";

type Tab = "overview" | "orders" | "downloads" | "reviews" | "become-seller" | "account";

type MeProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt?: string | null;
};

type BuyerOverview = {
  totals?: {
    totalPurchases?: number;
    totalAmountSpent?: number;
    totalPaidOrders?: number;
    downloadablePurchasedProducts?: number;
    totalReviewsSubmitted?: number;
    currency?: string;
  };
  recentPurchases?: Array<{
    id: string;
    total: number;
    currency: string;
    paymentStatus: string;
    paidAt: string | null;
    createdAt: string | null;
    itemCount: number;
    items: Array<{ productId: string; productName: string; quantity: number; lineTotal: number }>;
  }>;
  recentDownloads?: unknown[];
  notes?: { recentDownloads?: string };
};

type BuyerOrder = {
  id: string;
  buyerId: string;
  items: Array<{
    productId: string;
    productNameSnapshot: string;
    categoryId: string | null;
    unitPrice: number;
    discountPrice: number | null;
    effectivePrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  total: number;
  currency: string;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type OrdersResponse = {
  orders: BuyerOrder[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

type SellerApplication = {
  id: string;
  storeName: string;
  storeDescription: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type ApiError = Error & { status?: number; errors?: unknown };

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
    ...init,
  });
  const json: unknown = await res.json().catch(() => null);
  const obj = json && typeof json === "object" ? (json as Record<string, unknown>) : null;
  if (!res.ok) {
    const msg = (obj && typeof obj.message === "string" && obj.message) || `Request failed (${res.status})`;
    const err = new Error(msg) as ApiError;
    err.status = res.status;
    err.errors = obj?.errors;
    throw err;
  }
  return (obj && "data" in obj ? (obj.data as T) : (json as T));
}

async function getMySellerApplication(): Promise<SellerApplication | null> {
  try {
    return await api<SellerApplication>("/api/seller-applications/me");
  } catch (e: unknown) {
    const err = e as ApiError;
    if (err.status === 404) return null; // NOT_APPLIED (frontend-only state)
    throw e;
  }
}

function fmtMoney(n: unknown, currency = "USD") {
  const v = typeof n === "number" ? n : Number(n ?? 0);
  const safe = Number.isFinite(v) ? v : 0;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(safe);
  } catch {
    return `$${safe.toFixed(2)}`;
  }
}
function fmtDate(v: unknown) {
  if (!v) return "-";
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
}

function shortId(id: string) {
  if (!id) return "-";
  return id.length > 12 ? `${id.slice(0, 8)}...${id.slice(-4)}` : id;
}

function statusTone(status: string): "neutral" | "brand" | "success" | "warning" | "danger" {
  switch (status) {
    case "APPROVED":
    case "PAID":
    case "ACTIVE":
      return "success";
    case "PENDING":
    case "PENDING_PAYMENT":
      return "warning";
    case "REJECTED":
    case "FAILED":
    case "CANCELLED":
      return "danger";
    case "REFUNDED":
    case "ARCHIVED":
      return "neutral";
    default:
      return "brand";
  }
}

function pickTab(value: string | null): Tab {
  if (value === "orders" || value === "downloads" || value === "reviews" || value === "become-seller" || value === "account" || value === "overview") return value;
  return "overview";
}

function refundStatusTone(status: RefundRequest["status"]): "neutral" | "brand" | "success" | "warning" | "danger" {
  switch (status) {
    case "PENDING":
      return "warning";
    case "APPROVED":
      return "brand";
    case "REJECTED":
      return "danger";
    case "PROCESSED":
      return "success";
    default:
      return "neutral";
  }
}

export function BuyerDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isPending, isAuthenticated, refetch: refetchSession } = useAuthSession();
  const tab = pickTab(searchParams.get("tab"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<BuyerOverview | null>(null);
  const [orders, setOrders] = useState<OrdersResponse | null>(null);
  const [ordersPage, setOrdersPage] = useState(1);
  const [orderStatus, setOrderStatus] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<BuyerOrder | null>(null);

  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [refundsError, setRefundsError] = useState<string | null>(null);
  const [refundFormOrderId, setRefundFormOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refundReasonError, setRefundReasonError] = useState<string | null>(null);
  const [refundSubmittingFor, setRefundSubmittingFor] = useState<string | null>(null);

  const [downloadOrders, setDownloadOrders] = useState<BuyerOrder[]>([]);
  const [downloadPage, setDownloadPage] = useState(1);
  const [downloadHasMore, setDownloadHasMore] = useState(false);
  const [downloadLoadingMore, setDownloadLoadingMore] = useState(false);
  const [downloadLoadingKey, setDownloadLoadingKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  type MyReviewItem = { id: string; productId: string; orderId: string; rating: number; comment: string | null; visibilityStatus: string; createdAt: string | null; updatedAt: string | null; };
  const [myReviews, setMyReviews] = useState<MyReviewItem[]>([]);
  const [myReviewsLoading, setMyReviewsLoading] = useState(false);
  const [myReviewsError, setMyReviewsError] = useState<string | null>(null);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [reviewActionId, setReviewActionId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  const [application, setApplication] = useState<SellerApplication | null | undefined>(undefined); // undefined = not loaded
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appErrors, setAppErrors] = useState<{ storeName?: string; storeDescription?: string }>({});

  const [meProfile, setMeProfile] = useState<MeProfile | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileWarning, setProfileWarning] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "", revokeOtherSessions: true });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{ currentPassword?: string; newPassword?: string; confirmPassword?: string }>({});

  const isActiveBuyer = isAuthenticated && user?.role === "BUYER" && user?.status === "ACTIVE";

  const { latestRefundByOrder, openRefundByOrder } = useMemo(() => {
    const latest = new Map<string, RefundRequest>();
    const open = new Map<string, RefundRequest>();
    for (const refund of refunds) {
      const prev = latest.get(refund.orderId);
      const prevTime = prev?.createdAt ? new Date(prev.createdAt).getTime() : 0;
      const nextTime = refund.createdAt ? new Date(refund.createdAt).getTime() : 0;
      if (!prev || !(nextTime < prevTime)) latest.set(refund.orderId, refund);
      if (refund.status === "PENDING" || refund.status === "APPROVED") open.set(refund.orderId, refund);
    }
    return { latestRefundByOrder: latest, openRefundByOrder: open };
  }, [refunds]);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace("/login?next=/dashboard/buyer");
      return;
    }
    if (user?.role !== "BUYER") {
      router.replace(getDashboardPathForRole(user?.role));
    }
  }, [isPending, isAuthenticated, user?.role, user?.status, router]);

  const load = useCallback(async (current: Tab, opts?: { ordersPage?: number; orderStatus?: string }) => {
    setLoading(true);
    setError(null);
    try {
      if (current === "overview") {
        const [ov, app] = await Promise.all([api<BuyerOverview>("/api/dashboard/buyer"), getMySellerApplication()]);
        setOverview(ov);
        setApplication(app);
      }
      if (current === "orders") {
        const params = new URLSearchParams();
        const page = opts?.ordersPage ?? ordersPage;
        const status = opts?.orderStatus ?? orderStatus;
        params.set("page", String(page));
        params.set("limit", "10");
        if (status) params.set("paymentStatus", status);
        const [ordersResult, refundsResult] = await Promise.allSettled([
          api<OrdersResponse>(`/api/buyer/orders?${params.toString()}`),
          getMyRefunds({ page: 1, limit: 50 }),
        ]);
        if (refundsResult.status === "fulfilled") {
          setRefunds(Array.isArray(refundsResult.value?.refunds) ? refundsResult.value.refunds : []);
          setRefundsError(null);
        } else {
          const refundsMsg = refundsResult.reason instanceof Error && refundsResult.reason.message
            ? refundsResult.reason.message
            : "Failed to load refund requests.";
          setRefundsError(refundsMsg);
        }
        if (ordersResult.status === "rejected") throw ordersResult.reason;
        setOrders(ordersResult.value);
        // Keep the open purchase-details panel in sync with refreshed order/payment status.
        setSelectedOrder((prev) => (prev ? (ordersResult.value.orders ?? []).find((o) => o.id === prev.id) ?? prev : null));
      }
      if (current === "downloads") {
        setDownloadError(null);
        const page = 1;
        const limit = 20;
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        params.set("paymentStatus", "PAID"); // eligible downloads are PAID only (backend enforces final authorization)
        const res = await api<OrdersResponse>(`/api/buyer/orders?${params.toString()}`);
        const nextOrders = res.orders ?? [];
        setDownloadOrders(nextOrders);
        setDownloadPage(res.currentPage || page);
        const totalPages = res.totalPages || 0;
        setDownloadHasMore(totalPages > (res.currentPage || page));
      }

      if (current === "reviews") {
        setMyReviewsError(null);
        setMyReviewsLoading(true);
        try {
          const res = await api<{ reviews?: MyReviewItem[] }>("/api/reviews/me?page=1&limit=50");
          setMyReviews(Array.isArray(res?.reviews) ? res.reviews : []);
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : "Failed to load reviews.";
          setMyReviewsError(msg);
          setMyReviews([]);
        } finally {
          setMyReviewsLoading(false);
        }
      }
      if (current === "become-seller" || current === "account") {
        setProfileWarning(null);
        const appPromise = getMySellerApplication();
        const mePromise = api<MeProfile>("/api/users/me");
        const [appResult, meResult] = await Promise.allSettled([appPromise, mePromise]);

        if (appResult.status === "fulfilled") {
          setApplication(appResult.value);
        } else {
          throw appResult.reason;
        }

        if (meResult.status === "fulfilled") {
          setMeProfile(meResult.value);
          setProfileName((prev) => prev || meResult.value.name || "");
        } else {
          setMeProfile(null);
          setProfileWarning("Could not load full profile details right now. Showing session account data.");
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [ordersPage, orderStatus]);

  useEffect(() => {
    if (!isActiveBuyer) return;
    const t = setTimeout(() => {
      void load(tab);
    }, 0);
    return () => clearTimeout(t);
  }, [tab, isActiveBuyer, load]);

  function goTab(next: Tab) {
    setNotice(null);
    setError(null);
    setDownloadError(null);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`/dashboard/buyer?${params.toString()}`, { scroll: false });
  }

  async function submitRefundRequest(e: React.FormEvent, order: BuyerOrder) {
    e.preventDefault();
    if (refundSubmittingFor) return;
    const reason = refundReason.trim();
    if (!reason) {
      setRefundReasonError("Refund reason is required.");
      return;
    }
    if (reason.length > 500) {
      setRefundReasonError("Refund reason cannot exceed 500 characters.");
      return;
    }
    setRefundReasonError(null);
    setRefundSubmittingFor(order.id);
    try {
      const created = await createRefundRequest({ orderId: order.id, reason });
      setRefunds((prev) => [created, ...prev.filter((r) => r.id !== created.id)]);
      setRefundsError(null);
      setRefundFormOrderId(null);
      setRefundReason("");
      toast.success("Refund request submitted. An admin will review it soon.");
    } catch (err: unknown) {
      const msg = err instanceof Error && err.message ? err.message : "Failed to submit refund request.";
      setRefundReasonError(msg);
      toast.error(msg);
      if (err instanceof PublicApiError && (err.status === 409 || err.status === 404)) {
        // Refresh refunds so the UI reflects an existing open request or order state change.
        try {
          const latest = await getMyRefunds({ page: 1, limit: 50 });
          setRefunds(Array.isArray(latest?.refunds) ? latest.refunds : []);
          setRefundsError(null);
        } catch {
          // ignore secondary refresh failure
        }
      }
    } finally {
      setRefundSubmittingFor(null);
    }
  }

  function validateApplication() {
    const errs: { storeName?: string; storeDescription?: string } = {};
    const name = storeName.trim();
    const desc = storeDescription.trim();
    if (!name) errs.storeName = "Store name is required.";
    else if (name.length > 100) errs.storeName = "Store name cannot exceed 100 characters.";
    if (!desc) errs.storeDescription = "Store description is required.";
    else if (desc.length > 1000) errs.storeDescription = "Store description cannot exceed 1000 characters.";
    setAppErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    if (application?.status === "PENDING") {
      setError("You already have a pending seller application.");
      return;
    }
    if (application?.status === "APPROVED") {
      setError("Your seller application is already approved.");
      return;
    }
    if (!validateApplication()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setAppSubmitting(true);
    try {
      const created = await api<SellerApplication>("/api/seller-applications", {
        method: "POST",
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
        }),
      });
      setApplication(created);
      setStoreName("");
      setStoreDescription("");
      setAppErrors({});
      const msg = "Seller application submitted successfully. Your application is pending review.";
      setNotice(msg);
      toast.success(msg);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to submit seller application.";
      setError(msg);
      toast.error(msg);
      // Refresh status in case of 409 (pending already exists)
      try {
        const latest = await getMySellerApplication();
        setApplication(latest);
      } catch {
        // ignore secondary fetch error
      }
    } finally {
      setAppSubmitting(false);
    }
  }

  function getFilenameFromDisposition(header: string | null, fallback: string): string {
    if (!header) return fallback;
    // Prefer RFC 5987 filename*=UTF-8''...
    const starMatch = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
    if (starMatch?.[1]) {
      try {
        const decoded = decodeURIComponent(starMatch[1].replace(/["']/g, "").trim());
        if (decoded) return decoded;
      } catch {
        // fall through
      }
    }
    const plainMatch = header.match(/filename\s*=\s*"?([^";]+)"?/i);
    if (plainMatch?.[1]?.trim()) return plainMatch[1].trim();
    return fallback;
  }

  async function saveProfileName(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    const name = (profileName || meProfile?.name || user?.name || "").trim();
    const validationError = (() => {
      if (!name) return "Name is required.";
      if (name.length < 2) return "Name must be at least 2 characters long.";
      if (name.length > 50) return "Name cannot exceed 50 characters.";
      return null;
    })();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }
    setProfileSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({ name });
      if (updateError) {
        const msg = updateError.message || "Unable to update profile.";
        setError(msg);
        toast.error(msg);
        return;
      }
      const me = await api<MeProfile>("/api/users/me").catch(() => null);
      if (me) {
        setMeProfile(me);
        setProfileName(me.name || name);
      }
      await refetchSession();
      toast.success("Profile updated successfully.");
      setNotice("Profile updated successfully.");
    } catch {
      const msg = "Unable to update profile. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setProfileSaving(false);
    }
  }

  function validatePasswordForm() {
    const errs: { currentPassword?: string; newPassword?: string; confirmPassword?: string } = {};
    if (!passwordForm.currentPassword) errs.currentPassword = "Current password is required.";
    const p = passwordForm.newPassword;
    if (!p) errs.newPassword = "New password is required.";
    else if (p.length < 6) errs.newPassword = "Password must be at least 6 characters long.";
    else if (p.length > 128) errs.newPassword = "Password cannot exceed 128 characters.";
    else if (!/[A-Z]/.test(p)) errs.newPassword = "Password must include at least one uppercase letter.";
    else if (!/[a-z]/.test(p)) errs.newPassword = "Password must include at least one lowercase letter.";
    else if (!/[0-9]/.test(p)) errs.newPassword = "Password must include at least one number.";
    if (!passwordForm.confirmPassword) errs.confirmPassword = "Please confirm your new password.";
    else if (passwordForm.newPassword !== passwordForm.confirmPassword) errs.confirmPassword = "Passwords do not match.";
    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submitPasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    if (!validatePasswordForm()) {
      toast.error("Please fix the password fields.");
      return;
    }
    setPasswordSaving(true);
    try {
      const { error: pwError } = await authClient.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        revokeOtherSessions: passwordForm.revokeOtherSessions,
      });
      if (pwError) {
        const msg = pwError.message || "Unable to change password.";
        setError(msg);
        toast.error(msg);
        return;
      }
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "", revokeOtherSessions: true });
      setPasswordErrors({});
      toast.success("Password changed successfully.");
      setNotice("Password changed successfully.");
    } catch {
      const msg = "Unable to change password. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setPasswordSaving(false);
    }
  }

  async function saveEditedReview(reviewId: string) {
    if (reviewActionId) return;
    if (editRating < 1 || editRating > 5) { toast.error("Rating must be between 1 and 5."); return; }
    setReviewActionId(reviewId);
    try {
      await api(`/api/reviews/${reviewId}`, { method: "PATCH", body: JSON.stringify({ rating: editRating, comment: editComment }) });
      toast.success("Review updated.");
      setEditingReviewId(null);
      await load("reviews");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to update review.");
    } finally {
      setReviewActionId(null);
    }
  }

  async function deleteReview(reviewId: string) {
    if (reviewActionId) return;
    setReviewActionId(reviewId);
    try {
      await api(`/api/reviews/${reviewId}`, { method: "DELETE" });
      toast.success("Review deleted.");
      setConfirmDeleteReviewId(null);
      await load("reviews");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to delete review.");
    } finally {
      setReviewActionId(null);
    }
  }

  async function loadMoreDownloads() {
    if (downloadLoadingMore || loading || !downloadHasMore) return;
    setDownloadLoadingMore(true);
    setDownloadError(null);
    try {
      const nextPage = downloadPage + 1;
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", "20");
      params.set("paymentStatus", "PAID");
      const res = await api<OrdersResponse>(`/api/buyer/orders?${params.toString()}`);
      const nextOrders = res.orders ?? [];
      setDownloadOrders((prev) => {
        const seen = new Set(prev.map((o) => o.id));
        return [...prev, ...nextOrders.filter((o) => !seen.has(o.id))];
      });
      setDownloadPage(res.currentPage || nextPage);
      const totalPages = res.totalPages || 0;
      setDownloadHasMore(totalPages > (res.currentPage || nextPage));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load more downloads.";
      setDownloadError(msg);
      toast.error(msg);
    } finally {
      setDownloadLoadingMore(false);
    }
  }

  async function downloadPurchase(orderId: string, productId: string, productName: string) {
    const key = `${orderId}:${productId}`;
    if (downloadLoadingKey) return; // prevent duplicate clicks while a download is in progress
    setDownloadError(null);
    setDownloadLoadingKey(key);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/buyer/orders/${encodeURIComponent(orderId)}/products/${encodeURIComponent(productId)}/download`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "*/*" },
          cache: "no-store",
        },
      );

      if (!res.ok) {
        let message = "Download failed.";
        try {
          const json = (await res.json()) as { message?: unknown };
          if (typeof json?.message === "string" && json.message) message = json.message;
        } catch {
          // non-JSON error body
        }
        if (res.status === 401) message = message || "Please sign in again to download this file.";
        if (res.status === 403) message = message || "This download is not available for your account or order status.";
        if (res.status === 404) message = message || "Download not found.";
        throw new Error(message);
      }

      const blob = await res.blob();
      const fallbackName = `${productName || "digital-product"}`;
      const filename = getFilenameFromDisposition(res.headers.get("content-disposition"), fallbackName);
      const objectUrl = window.URL.createObjectURL(blob);
      try {
        const a = document.createElement("a");
        a.href = objectUrl;
        a.download = filename;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } finally {
        window.URL.revokeObjectURL(objectUrl);
      }

      toast.success(`Download started: ${filename}`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unable to download file.";
      setDownloadError(msg);
      toast.error(msg);
    } finally {
      setDownloadLoadingKey(null);
    }
  }

  const navItems: { id: Tab | "profile"; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "My Orders", icon: ShoppingBag },
    { id: "downloads", label: "My Downloads", icon: Download },
    { id: "reviews", label: "My Reviews", icon: Star },
    { id: "become-seller", label: "Become a Seller", icon: Store },
    { id: "account", label: "Account", icon: UserCircle },
    { id: "profile", label: "My Profile", icon: UserCircle2 },
  ];

  if (isPending) {
    return (
      <div className="container-shell py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-4 h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "BUYER") return null;

  if (user.status !== "ACTIVE") {
    return (
      <div className="container-shell py-10">
        <Alert variant="destructive">
          <AlertTitle>Account not active</AlertTitle>
          <AlertDescription>
            Your account is not active. Buyer dashboard access requires an active account.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const currency = overview?.totals?.currency || "USD";

  return (
    <DashboardSidebarProvider>
      <div className="dashboard-glass min-h-[calc(100dvh-4rem)] bg-background lg:flex">
        <DashboardSidebar>
          <DashboardSidebarHeader>
            <DashboardBrand subtitle="Buyer dashboard" />
          </DashboardSidebarHeader>
          <DashboardSidebarContent>
            <DashboardSidebarGroupLabel>My account</DashboardSidebarGroupLabel>
            <DashboardSidebarNav items={navItems} activeId={tab} onSelect={(id) => { if (id === "profile") { router.push("/dashboard/profile"); return; } goTab(id as Tab); }} />
          </DashboardSidebarContent>
          <DashboardSidebarFooter>
            <p className="text-xs text-muted">Buyer workspace</p>
          </DashboardSidebarFooter>
        </DashboardSidebar>

        <DashboardSidebarInset>
          <div className="container-shell py-6 pb-24 sm:py-8 sm:pb-8">
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DashboardSidebarTrigger className="shrink-0" />
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => void load(tab)} disabled={loading || appSubmitting}>
                  Refresh
                </Button>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand">Buyer</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">My Dashboard</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Track your purchases, orders, and seller application in one place.</p>
              </div>
            </div>

            <div className="space-y-4">
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          {notice ? (
            <Alert>
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          ) : null}
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : null}

          {!loading && tab === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total purchases" value={String(overview?.totals?.totalPurchases ?? 0)} icon={ShoppingBag} tone="blue" />
                <StatCard label="Paid orders" value={String(overview?.totals?.totalPaidOrders ?? 0)} icon={PackageCheck} tone="emerald" />
                <StatCard label="Total spent" value={fmtMoney(overview?.totals?.totalAmountSpent, currency)} icon={Wallet} tone="violet" description="Paid purchase total" />
                <StatCard label="Downloadable products" value={String(overview?.totals?.downloadablePurchasedProducts ?? 0)} icon={Download} tone="slate" />
                <StatCard label="Reviews submitted" value={String(overview?.totals?.totalReviewsSubmitted ?? 0)} icon={Star} tone="amber" />
                <Card className="relative overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <CardDescription className="text-[13px] font-medium text-muted">Seller application</CardDescription>
                        <div className="pt-1">
                          {application === undefined ? <span className="text-sm text-muted">Loading...</span> : application ? <Badge tone={statusTone(application.status)}>{application.status}</Badge> : <Badge tone="neutral">NOT APPLIED</Badge>}
                        </div>
                      </div>
                      <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
                        <Store className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" onClick={() => goTab("become-seller")}>
                      {application?.status === "PENDING" ? "View status" : application?.status === "APPROVED" ? "View details" : application?.status === "REJECTED" ? "Review & reapply" : "Apply to sell"}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div>
                    <CardTitle>Recent purchases</CardTitle>
                    <CardDescription>Your latest orders.</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => goTab("orders")}>View all orders</Button>
                </CardHeader>
                <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
                  <table className="w-full min-w-[680px] text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Items</th><th className="py-2 pr-3">Total</th><th className="py-2">Date</th></tr></thead>
                    <tbody>
                      {(overview?.recentPurchases ?? []).map((o) => (
                        <tr key={o.id} className="border-b align-top last:border-0">
                          <td className="py-2 pr-3">
                            <div className="font-mono text-xs">{o.id}</div>
                            <div className="mt-1 text-xs text-muted-2">{o.items.map((it) => it.productName).join(", ") || `${o.itemCount} item(s)`}</div>
                          </td>
                          <td className="py-2 pr-3"><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge></td>
                          <td className="py-2 pr-3">{o.itemCount}</td>
                          <td className="py-2 pr-3">{fmtMoney(o.total, o.currency || currency)}</td>
                          <td className="py-2">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                        </tr>
                      ))}
                      {(overview?.recentPurchases ?? []).length === 0 && <tr><td className="py-4 text-muted" colSpan={5}>No purchases yet. Explore products to place your first order.</td></tr>}
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Downloads</CardTitle>
                  <CardDescription>Purchased digital products.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted">
                    {overview?.notes?.recentDownloads || "Download history tracking is not available. Use your paid orders to access purchased products."}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
          {!loading && tab === "orders" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div>
                    <CardTitle>My orders</CardTitle>
                    <CardDescription>Your order history and purchase details.</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => void load("orders", { ordersPage })} disabled={loading}>Refresh</Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <select className="flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm" value={orderStatus} onChange={(e) => { setOrderStatus(e.target.value); setOrdersPage(1); }}>
                      <option value="">All statuses</option>
                      {["PENDING_PAYMENT","PAID","FAILED","CANCELLED","REFUNDED"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <Button variant="outline" onClick={() => { setOrdersPage(1); void load("orders", { ordersPage: 1 }); }}>Apply filter</Button>
                    <Button variant="ghost" onClick={() => { setOrderStatus(""); setOrdersPage(1); void load("orders", { ordersPage: 1, orderStatus: "" }); }}>Clear</Button>
                  </div>

                  {refundsError ? (
                    <Alert variant="destructive">
                      <AlertTitle>Refund requests unavailable</AlertTitle>
                      <AlertDescription>{refundsError}</AlertDescription>
                    </Alert>
                  ) : null}

                  <div className="max-w-full overflow-x-auto overscroll-x-contain">
                    <table className="w-full min-w-[820px] text-sm">
                      <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Items</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Refund</th><th className="py-2 pr-3">Total</th><th className="py-2">Action</th></tr></thead>
                      <tbody>
                        {(orders?.orders ?? []).map((o) => {
                          const refund = latestRefundByOrder.get(o.id) ?? null;
                          return (
                            <tr key={o.id} className="border-b align-top last:border-0">
                              <td className="py-2 pr-3">
                                <div className="font-mono text-xs text-foreground" title={o.id}>{shortId(o.id)}</div>
                              </td>
                              <td className="py-2 pr-3 whitespace-nowrap">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                              <td className="py-2 pr-3">
                                <div className="space-y-1">
                                  {o.items.slice(0, 2).map((it, idx) => (
                                    <div key={`${o.id}-${it.productId}-${idx}`} className="text-xs">
                                      <span className="font-medium text-foreground">{it.productNameSnapshot}</span>
                                      <span className="text-muted-2"> × {it.quantity}</span>
                                    </div>
                                  ))}
                                  {o.items.length > 2 ? <div className="text-xs text-muted-2">+{o.items.length - 2} more</div> : null}
                                </div>
                              </td>
                              <td className="py-2 pr-3"><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge></td>
                              <td className="py-2 pr-3">
                                {refund ? (
                                  <div className="space-y-1">
                                    <Badge tone={refundStatusTone(refund.status)}>{refund.status}</Badge>
                                    <p className="max-w-[160px] truncate text-xs text-muted-2" title={refund.reason}>{refund.reason}</p>
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-2">-</span>
                                )}
                              </td>
                              <td className="py-2 pr-3 font-medium">{fmtMoney(o.total, o.currency)}</td>
                              <td className="py-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedOrder(o);
                                    setRefundFormOrderId(null);
                                    setRefundReason("");
                                    setRefundReasonError(null);
                                  }}
                                >
                                  View details
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                        {(orders?.orders ?? []).length === 0 && <tr><td className="py-4 text-muted" colSpan={7}>No orders found for the selected filter.</td></tr>}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <p className="text-muted">Total: {orders?.total ?? 0} · Page {orders?.currentPage ?? 1} of {Math.max(1, orders?.totalPages ?? 1)}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) <= 1} onClick={() => { const p = Math.max(1, (orders?.currentPage ?? 1) - 1); setOrdersPage(p); void load("orders", { ordersPage: p }); }}>Previous</Button>
                      <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) >= (orders?.totalPages ?? 1)} onClick={() => { const p = (orders?.currentPage ?? 1) + 1; setOrdersPage(p); void load("orders", { ordersPage: p }); }}>Next</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {selectedOrder ? (
                <Card>
                  <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <CardTitle>Purchase details</CardTitle>
                      <CardDescription className="break-all">
                        Order <span className="font-mono text-xs">{selectedOrder.id}</span>
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedOrder(null);
                        setRefundFormOrderId(null);
                        setRefundReason("");
                        setRefundReasonError(null);
                      }}
                    >
                      Close
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div><p className="text-muted">Purchase date</p><p className="font-medium text-foreground">{fmtDate(selectedOrder.createdAt)}</p></div>
                      <div><p className="text-muted">Paid date</p><p className="font-medium text-foreground">{selectedOrder.paidAt ? fmtDate(selectedOrder.paidAt) : "Not paid"}</p></div>
                      <div><p className="text-muted">Payment status</p><div className="mt-1"><Badge tone={statusTone(selectedOrder.paymentStatus)}>{selectedOrder.paymentStatus}</Badge></div></div>
                      <div><p className="text-muted">Currency</p><p className="font-medium text-foreground">{selectedOrder.currency}</p></div>
                    </div>

                    <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-md border border-border">
                      <table className="w-full min-w-[680px] text-sm">
                        <thead className="bg-surface-muted/40">
                          <tr className="border-b text-left text-muted">
                            <th className="px-3 py-2 pr-3">Product</th>
                            <th className="px-3 py-2 pr-3">Qty</th>
                            <th className="px-3 py-2 pr-3">Unit price</th>
                            <th className="px-3 py-2 pr-3">Discount</th>
                            <th className="px-3 py-2 pr-3">Effective</th>
                            <th className="px-3 py-2">Line total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrder.items.map((it, idx) => (
                            <tr key={`${selectedOrder.id}-${it.productId}-${idx}`} className="border-b last:border-0">
                              <td className="px-3 py-2 pr-3 font-medium text-foreground">{it.productNameSnapshot}</td>
                              <td className="px-3 py-2 pr-3">{it.quantity}</td>
                              <td className="px-3 py-2 pr-3">{fmtMoney(it.unitPrice, selectedOrder.currency)}</td>
                              <td className="px-3 py-2 pr-3">{it.discountPrice == null ? "-" : fmtMoney(it.discountPrice, selectedOrder.currency)}</td>
                              <td className="px-3 py-2 pr-3">{fmtMoney(it.effectivePrice, selectedOrder.currency)}</td>
                              <td className="px-3 py-2">{fmtMoney(it.lineTotal, selectedOrder.currency)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="ml-auto max-w-sm space-y-2 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                      <div className="flex justify-between gap-4"><span className="text-muted">Subtotal</span><span className="font-medium text-foreground">{fmtMoney(selectedOrder.subtotal, selectedOrder.currency)}</span></div>
                      <div className="flex justify-between gap-4 border-t border-border pt-2"><span className="text-muted">Final total</span><span className="font-semibold text-foreground">{fmtMoney(selectedOrder.total, selectedOrder.currency)}</span></div>
                    </div>
                    <p className="text-xs text-muted-2">Prices shown are the immutable order snapshot captured at purchase time.</p>

                    {(() => {
                      const latestRefund = latestRefundByOrder.get(selectedOrder.id) ?? null;
                      const openRefund = openRefundByOrder.get(selectedOrder.id) ?? null;
                      const eligible = selectedOrder.paymentStatus === "PAID" && !openRefund && latestRefund?.status !== "PROCESSED";
                      const formOpen = refundFormOrderId === selectedOrder.id;
                      const submitting = refundSubmittingFor === selectedOrder.id;
                      return (
                        <div className="rounded-xl border border-border/80 p-4 sm:p-5">
                          <div>
                            <p className="text-sm font-semibold text-foreground">Refund request</p>
                            <p className="mt-1 text-xs leading-5 text-muted-2">
                              Paid orders can be submitted for admin review. An admin processes approved refunds and updates your order and payment records.
                            </p>
                          </div>

                          {latestRefund ? (
                            <div className="mt-4 space-y-3 rounded-lg border border-border/70 bg-surface-muted/10 p-3 text-sm">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-muted">Latest request</span>
                                <Badge tone={refundStatusTone(latestRefund.status)}>{latestRefund.status}</Badge>
                              </div>
                              <div className="grid gap-2 text-xs sm:grid-cols-2">
                                <div>
                                  <span className="text-muted-2">Amount: </span>
                                  <span className="font-medium text-foreground">{fmtMoney(latestRefund.amount, latestRefund.currency)}</span>
                                </div>
                                <div>
                                  <span className="text-muted-2">Requested: </span>
                                  <span className="font-medium text-foreground">{fmtDate(latestRefund.createdAt)}</span>
                                </div>
                                {latestRefund.reviewedAt ? (
                                  <div>
                                    <span className="text-muted-2">Reviewed: </span>
                                    <span className="font-medium text-foreground">{fmtDate(latestRefund.reviewedAt)}</span>
                                  </div>
                                ) : null}
                                {latestRefund.processedAt ? (
                                  <div>
                                    <span className="text-muted-2">Processed: </span>
                                    <span className="font-medium text-foreground">{fmtDate(latestRefund.processedAt)}</span>
                                  </div>
                                ) : null}
                              </div>
                              <div className="text-xs">
                                <p className="text-muted-2">Reason</p>
                                <p className="mt-1 break-words text-foreground">{latestRefund.reason}</p>
                              </div>
                              {latestRefund.status === "REJECTED" && latestRefund.rejectionReason ? (
                                <div className="rounded-md border border-danger/30 bg-danger-soft/40 p-2.5 text-xs">
                                  <p className="font-medium text-danger">Rejection reason</p>
                                  <p className="mt-1 break-words text-foreground">{latestRefund.rejectionReason}</p>
                                </div>
                              ) : null}
                              {latestRefund.status === "PENDING" ? (
                                <p className="text-xs text-muted-2">Waiting for admin review.</p>
                              ) : null}
                              {latestRefund.status === "APPROVED" ? (
                                <p className="text-xs text-muted-2">Approved. Waiting for the admin to process the refund.</p>
                              ) : null}
                              {latestRefund.status === "PROCESSED" ? (
                                <p className="text-xs text-muted-2">Refund processed. This order and its payment are now marked as refunded.</p>
                              ) : null}
                            </div>
                          ) : (
                            <p className="mt-3 text-xs text-muted-2">No refund requests for this order.</p>
                          )}

                          {eligible && !formOpen ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="mt-4"
                              onClick={() => {
                                setRefundFormOrderId(selectedOrder.id);
                                setRefundReason("");
                                setRefundReasonError(null);
                              }}
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              {latestRefund ? "Request another refund" : "Request refund"}
                            </Button>
                          ) : null}

                          {eligible && formOpen ? (
                            <form className="mt-4 space-y-3" onSubmit={(e) => void submitRefundRequest(e, selectedOrder)} noValidate>
                              <div className="space-y-1.5">
                                <Label htmlFor={`refund-reason-${selectedOrder.id}`}>Why are you requesting a refund?</Label>
                                <textarea
                                  id={`refund-reason-${selectedOrder.id}`}
                                  className="min-h-[96px] w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground shadow-xs outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                                  value={refundReason}
                                  onChange={(e) => {
                                    setRefundReason(e.target.value);
                                    if (refundReasonError) setRefundReasonError(null);
                                  }}
                                  maxLength={500}
                                  placeholder="Describe the issue with your order (required)."
                                  disabled={submitting}
                                  aria-invalid={refundReasonError ? true : undefined}
                                  aria-describedby={refundReasonError ? `refund-reason-error-${selectedOrder.id}` : undefined}
                                  required
                                />
                                <div className="flex items-center justify-between gap-2 text-xs text-muted-2">
                                  <span>
                                    {refundReasonError ? (
                                      <span id={`refund-reason-error-${selectedOrder.id}`} className="text-danger" role="alert">
                                        {refundReasonError}
                                      </span>
                                    ) : (
                                      "Up to 500 characters."
                                    )}
                                  </span>
                                  <span className="shrink-0">{refundReason.length}/500</span>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Button type="submit" size="sm" disabled={submitting}>
                                  {submitting ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                  {submitting ? "Submitting..." : "Submit refund request"}
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  disabled={submitting}
                                  onClick={() => {
                                    setRefundFormOrderId(null);
                                    setRefundReason("");
                                    setRefundReasonError(null);
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </form>
                          ) : null}

                          {selectedOrder.paymentStatus === "REFUNDED" && latestRefund?.status !== "PROCESSED" ? (
                            <p className="mt-3 text-xs text-muted-2">This order has already been refunded.</p>
                          ) : null}
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              ) : null}
            </div>
          )}

          {!loading && tab === "downloads" && (
            <Card>
              <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div>
                  <CardTitle>My downloads</CardTitle>
                  <CardDescription>Download digital products from your paid purchases. Download access is authorized by the server for paid, eligible orders only.</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={() => void load("downloads")} disabled={loading || downloadLoadingKey !== null}>Refresh</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {downloadError ? (
                  <Alert variant="destructive">
                    <AlertTitle>Download error</AlertTitle>
                    <AlertDescription>{downloadError}</AlertDescription>
                  </Alert>
                ) : null}

                {(() => {
                  const eligible = (downloadOrders ?? []).flatMap((o) =>
                    o.paymentStatus === "PAID"
                      ? o.items.map((it, idx) => ({
                          key: `${o.id}:${it.productId}:${idx}`,
                          orderId: o.id,
                          productId: it.productId,
                          productName: it.productNameSnapshot,
                          quantity: it.quantity,
                          paymentStatus: o.paymentStatus,
                          purchaseDate: o.paidAt ?? o.createdAt,
                        }))
                      : [],
                  );

                  if (eligible.length === 0 && !loading) {
                    return (
                      <EmptyStateCard
                        icon={Download}
                        title="No downloadable products yet"
                        description="When you complete a paid purchase, your eligible digital products will appear here."
                      />
                    );
                  }

                  return (
                    <div className="space-y-3">
                      <div className="max-w-full overflow-x-auto overscroll-x-contain">
                        <table className="w-full min-w-[680px] text-sm">
                          <thead>
                            <tr className="border-b text-left text-muted">
                              <th className="py-2 pr-3">Product</th>
                              <th className="py-2 pr-3">Order</th>
                              <th className="py-2 pr-3">Purchase date</th>
                              <th className="py-2 pr-3">Qty</th>
                              <th className="py-2 pr-3">Status</th>
                              <th className="py-2">Download</th>
                            </tr>
                          </thead>
                          <tbody>
                            {eligible.map((item) => {
                              const loadingThis = downloadLoadingKey === `${item.orderId}:${item.productId}`;
                              return (
                                <tr key={item.key} className="border-b align-top last:border-0">
                                  <td className="py-2 pr-3 font-medium text-foreground">{item.productName}</td>
                                  <td className="py-2 pr-3 font-mono text-xs" title={item.orderId}>{shortId(item.orderId)}</td>
                                  <td className="py-2 pr-3 whitespace-nowrap">{fmtDate(item.purchaseDate)}</td>
                                  <td className="py-2 pr-3">{item.quantity}</td>
                                  <td className="py-2 pr-3"><Badge tone={statusTone(item.paymentStatus)}>{item.paymentStatus}</Badge></td>
                                  <td className="py-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={downloadLoadingKey !== null}
                                      aria-label={`Download ${item.productName}`}
                                      onClick={() => void downloadPurchase(item.orderId, item.productId, item.productName)}
                                    >
                                      <Download className="h-4 w-4" aria-hidden="true" />
                                      {loadingThis ? "Downloading..." : "Download"}
                                    </Button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted-2">Showing paid purchases loaded so far. {downloadHasMore ? "More paid orders may be available." : "No more paid orders to load."}</p>
                        {downloadHasMore ? (
                          <Button size="sm" variant="outline" onClick={() => void loadMoreDownloads()} disabled={downloadLoadingMore || loading || downloadLoadingKey !== null}>
                            {downloadLoadingMore ? "Loading..." : "Load more"}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })()}

                <p className="text-xs text-muted-2">Downloads are available only for paid purchases. Refunded, cancelled, failed, or pending orders are not eligible.</p>
              </CardContent>
            </Card>
          )}

          {!loading && tab === "reviews" && (
        <Card>
          <CardHeader>
            <CardTitle>My Reviews</CardTitle>
            <CardDescription>View and manage reviews you submitted for verified purchases.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {myReviewsError ? (
              <Alert variant="destructive"><AlertTitle>Could not load reviews</AlertTitle><AlertDescription>{myReviewsError}</AlertDescription></Alert>
            ) : null}
            {myReviewsLoading ? <p className="text-sm text-muted">Loading reviews...</p> : null}
            {!myReviewsLoading && myReviews.length === 0 && !myReviewsError ? (
              <EmptyStateCard
                icon={Star}
                title="No reviews yet"
                description="After a verified paid purchase, you can submit a review from the product page."
              />
            ) : null}
            {myReviews.map((r) => {
              const isEditing = editingReviewId === r.id;
              const busy = reviewActionId === r.id;
              return (
                <div key={r.id} className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-foreground">Product ID: <span className="break-all font-mono text-xs">{r.productId}</span></p>
                      <p className="mt-1 text-xs text-muted-2">Order: <span className="font-mono">{shortId(r.orderId)}</span> • {fmtDate(r.createdAt)}</p>
                      <p className="mt-1 text-xs text-muted-2">Visibility: {r.visibilityStatus}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!isEditing ? (
                        <>
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => { setEditingReviewId(r.id); setEditRating(r.rating); setEditComment(r.comment ?? ""); }}>Edit</Button>
                          <Button size="sm" variant="destructive" disabled={busy} onClick={() => setConfirmDeleteReviewId(r.id)}>{busy ? "..." : "Delete"}</Button>
                        </>
                      ) : null}
                    </div>
                  </div>
                  {!isEditing ? (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-foreground">Rating: {r.rating}/5</p>
                      <p className="mt-1 text-sm text-muted">{r.comment || "No comment provided."}</p>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted">Rating</label>
                        <select className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm" value={editRating} onChange={(e) => setEditRating(Number(e.target.value))} disabled={busy}>
                          {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} star{n===1?"":"s"}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted">Comment</label>
                        <textarea className="min-h-[90px] w-full rounded-md border border-border bg-surface px-3 py-2 text-sm" value={editComment} onChange={(e) => setEditComment(e.target.value)} maxLength={1000} disabled={busy} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => void saveEditedReview(r.id)} disabled={busy}>{busy ? "Saving..." : "Save"}</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingReviewId(null)} disabled={busy}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {!loading && tab === "become-seller" && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Become a seller</CardTitle>
                  <CardDescription>Apply to sell digital products on PixelMart. Applications are reviewed by an admin.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {application === undefined ? (
                    <div className="space-y-2"><Skeleton className="h-6 w-40" /><Skeleton className="h-20 w-full" /></div>
                  ) : null}

                  {application?.status === "PENDING" ? (
                    <Alert>
                      <AlertTitle>Application pending review</AlertTitle>
                      <AlertDescription>
                        Your seller application was submitted on {fmtDate(application.createdAt)} and is currently pending admin review. You cannot submit another application while this one is pending.
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  {application?.status === "APPROVED" ? (
                    <Alert>
                      <AlertTitle>Application approved</AlertTitle>
                      <AlertDescription>
                        Your seller application was approved{application.reviewedAt ? ` on ${fmtDate(application.reviewedAt)}` : ""}. If your account role has been updated, sign out and sign in again (or refresh your session) to access the Seller Dashboard.
                        <div className="mt-3">
                          <Button size="sm" variant="outline" onClick={() => router.push("/dashboard/seller")}>Go to Seller Dashboard</Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  {application?.status === "REJECTED" ? (
                    <Alert variant="destructive">
                      <AlertTitle>Application rejected</AlertTitle>
                      <AlertDescription>
                        Your previous application was reviewed{application.reviewedAt ? ` on ${fmtDate(application.reviewedAt)}` : ""} and was not approved. You can submit a new application below.
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  {application ? (
                    <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                      <p className="font-medium text-foreground">Current application</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div><span className="text-muted">Store name:</span> <span className="text-foreground">{application.storeName}</span></div>
                        <div><span className="text-muted">Status:</span> <Badge tone={statusTone(application.status)}>{application.status}</Badge></div>
                        <div className="sm:col-span-2"><span className="text-muted">Store description:</span> <p className="mt-1 whitespace-pre-wrap break-words text-foreground">{application.storeDescription}</p></div>
                      </div>
                    </div>
                  ) : null}

                  {(application === null || application?.status === "REJECTED") ? (
                    <form className="space-y-4" onSubmit={submitApplication} noValidate>
                      <div className="space-y-2">
                        <Label htmlFor="storeName">Store name *</Label>
                        <Input
                          id="storeName"
                          value={storeName}
                          onChange={(e) => { setStoreName(e.target.value); if (appErrors.storeName) setAppErrors((p) => ({ ...p, storeName: undefined })); }}
                          maxLength={100}
                          placeholder="Your store name"
                          aria-invalid={!!appErrors.storeName}
                          disabled={appSubmitting}
                          required
                        />
                        {appErrors.storeName ? <p className="text-sm text-danger" role="status">{appErrors.storeName}</p> : null}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="storeDescription">Store description *</Label>
                        <textarea
                          id="storeDescription"
                          className="flex min-h-[140px] w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground"
                          value={storeDescription}
                          onChange={(e) => { setStoreDescription(e.target.value); if (appErrors.storeDescription) setAppErrors((p) => ({ ...p, storeDescription: undefined })); }}
                          maxLength={1000}
                          placeholder="Describe what you plan to sell and your store focus."
                          aria-invalid={!!appErrors.storeDescription}
                          disabled={appSubmitting}
                          required
                        />
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-2">
                          <span>{appErrors.storeDescription ? <span className="text-danger">{appErrors.storeDescription}</span> : "Be clear and specific. This is reviewed by an admin."}</span>
                          <span>{storeDescription.trim().length}/1000</span>
                        </div>
                      </div>
                      <Button type="submit" disabled={appSubmitting}>
                        {appSubmitting ? "Submitting..." : "Submit seller application"}
                      </Button>
                    </form>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          )}

          {!loading && tab === "account" && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Profile</CardTitle>
                  <CardDescription>Your account information. Role and account status are managed by the platform and cannot be changed here.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profileWarning ? (
                    <Alert>
                      <AlertTitle>Profile details unavailable</AlertTitle>
                      <AlertDescription>{profileWarning}</AlertDescription>
                    </Alert>
                  ) : null}
                  <div>
                    <p className="text-sm font-medium text-foreground">Update display name</p>
                    <p className="mt-1 text-xs text-muted-2">Update your account display name.</p>
                    <form className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={saveProfileName}>
                      <div className="flex-1 space-y-2">
                        <Label htmlFor="profileName">Display name</Label>
                        <Input id="profileName" value={profileName || (meProfile?.name ?? "")} onChange={(e) => setProfileName(e.target.value)} maxLength={50} disabled={profileSaving} />
                      </div>
                      <Button type="submit" disabled={profileSaving}>{profileSaving ? "Saving..." : "Save name"}</Button>
                    </form>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Password &amp; security</CardTitle>
                  <CardDescription>Change your password using your current password. This uses the existing Better Auth password change flow.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4 max-w-xl" onSubmit={submitPasswordChange} noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current password</Label>
                      <Input id="currentPassword" type="password" autoComplete="current-password" value={passwordForm.currentPassword} onChange={(e) => { setPasswordForm((p) => ({ ...p, currentPassword: e.target.value })); if (passwordErrors.currentPassword) setPasswordErrors((p) => ({ ...p, currentPassword: undefined })); }} disabled={passwordSaving} aria-invalid={!!passwordErrors.currentPassword} />
                      {passwordErrors.currentPassword ? <p className="text-sm text-danger" role="status">{passwordErrors.currentPassword}</p> : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New password</Label>
                      <Input id="newPassword" type="password" autoComplete="new-password" value={passwordForm.newPassword} onChange={(e) => { setPasswordForm((p) => ({ ...p, newPassword: e.target.value })); if (passwordErrors.newPassword) setPasswordErrors((p) => ({ ...p, newPassword: undefined })); }} disabled={passwordSaving} aria-invalid={!!passwordErrors.newPassword} />
                      <p className="text-xs text-muted-2">At least 6 characters, with one uppercase letter, one lowercase letter, and one number.</p>
                      {passwordErrors.newPassword ? <p className="text-sm text-danger" role="status">{passwordErrors.newPassword}</p> : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm new password</Label>
                      <Input id="confirmPassword" type="password" autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(e) => { setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value })); if (passwordErrors.confirmPassword) setPasswordErrors((p) => ({ ...p, confirmPassword: undefined })); }} disabled={passwordSaving} aria-invalid={!!passwordErrors.confirmPassword} />
                      {passwordErrors.confirmPassword ? <p className="text-sm text-danger" role="status">{passwordErrors.confirmPassword}</p> : null}
                    </div>
                    <label className="flex items-center gap-2 text-sm text-muted">
                      <input type="checkbox" checked={passwordForm.revokeOtherSessions} onChange={(e) => setPasswordForm((p) => ({ ...p, revokeOtherSessions: e.target.checked }))} disabled={passwordSaving} />
                      Sign out other sessions after password change
                    </label>
                    <Button type="submit" disabled={passwordSaving}>{passwordSaving ? "Changing password..." : "Change password"}</Button>
                    <p className="text-xs text-muted-2">If you signed in with Google only and do not have a password, password change may not be available.</p>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Seller application status</CardTitle>
                  <CardDescription>Track your seller application.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {application === undefined ? <Skeleton className="h-10 w-full" /> : null}
                  {application === null ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-muted">You have not applied to become a seller yet.</p>
                      <Button size="sm" onClick={() => goTab("become-seller")}>Apply now</Button>
                    </div>
                  ) : null}
                  {application ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-sm">
                        <p className="text-foreground"><span className="text-muted">Store:</span> {application.storeName}</p>
                        <div className="mt-1"><Badge tone={statusTone(application.status)}>{application.status}</Badge></div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => goTab("become-seller")}>View application</Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          )}

          {!loading && tab === "overview" && !overview && !error && (
            <Card><CardContent className="py-8 text-sm text-muted">No dashboard data available.</CardContent></Card>
          )}
            </div>
          </div>
        </DashboardSidebarInset>
      </div>

      <div className="dashboard-glass">
        <ConfirmDialog
          open={!!confirmDeleteReviewId}
          title="Delete this review?"
          description="This action cannot be undone. The review will be permanently removed."
          confirmLabel="Delete review"
          confirmingLabel="Deleting..."
          confirmVariant="destructive"
          confirming={!!(confirmDeleteReviewId && reviewActionId === confirmDeleteReviewId)}
          onCancel={() => { if (!reviewActionId) setConfirmDeleteReviewId(null); }}
          onConfirm={() => { if (confirmDeleteReviewId) void deleteReview(confirmDeleteReviewId); }}
        />
      </div>
    </DashboardSidebarProvider>
  );
}





