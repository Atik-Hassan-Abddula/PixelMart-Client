"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3, Boxes, Clock3, CreditCard, DollarSign, LayoutDashboard, MessageSquare, Package, PackageCheck, RotateCcw, ShoppingBag, Store, UserCheck, UserCircle2, Users } from "lucide-react";
import { AdminChartCard, AdminKpiCard, GlassAreaChart, GlassBarChart, GlassDonutChart, GlassHorizontalBars, compactMoney } from "@/components/dashboard/admin-charts";
import { cn } from "@/lib/utils";
import { DashboardBrand, DashboardSidebar, DashboardSidebarContent, DashboardSidebarFooter, DashboardSidebarHeader, DashboardSidebarInset, DashboardSidebarGroupLabel, DashboardSidebarNav, DashboardSidebarProvider, DashboardSidebarTrigger, type DashboardNavItem } from "@/components/ui/dashboard-shell";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { API_BASE_URL } from "@/lib/public-api";
import { toast } from "sonner";
import { AdminSellerVerificationsPanel } from "@/components/dashboard/admin-seller-verifications-panel";
import { AdminRefundsPanel } from "@/components/dashboard/admin-refunds-panel";
import { ShieldCheck } from "lucide-react";

type Tab = "overview" | "users" | "sellers" | "products" | "categories" | "orders" | "payments" | "refunds" | "reviews" | "analytics" | "verifications";

function pickAdminTab(value: string | null): Tab {
  if (
    value === "overview" ||
    value === "users" ||
    value === "sellers" ||
    value === "products" ||
    value === "categories" ||
    value === "orders" ||
    value === "payments" ||
    value === "refunds" ||
    value === "reviews" ||
    value === "analytics" ||
    value === "verifications"
  ) {
    return value;
  }
  return "overview";
}

type AdminUser = { id: string; name: string; email: string; role: string; status: string; createdAt?: string | null };
type SellerApp = { id: string; storeName: string; storeDescription?: string; status: string; applicantId?: string; applicant?: { name?: string; email?: string } | null; createdAt?: string | null };
type AdminProduct = { id: string; name: string; status: string; regularPrice?: number; discountPrice?: number | null; currency?: string; sellerId?: string; seller?: { name?: string; email?: string } | null; category?: { name?: string } | null; createdAt?: string | null; rejectionReason?: string | null };
type Category = { id?: string; _id?: string; name: string; slug: string; isActive: boolean };
type AdminOrder = { id: string; buyerId: string; total: number; currency: string; paymentStatus: string; paymentId?: string | null; createdAt?: string | null; paidAt?: string | null; itemCount?: number };
type AdminPayment = { id: string; orderId: string; buyerId?: string; amount: number; currency: string; status: string; provider?: string; createdAt?: string | null; verifiedAt?: string | null; paidAt?: string | null };
type AdminReview = { id: string; productId: string; buyerId: string; rating: number; comment: string | null; visibilityStatus: "VISIBLE" | "HIDDEN"; createdAt?: string | null; reviewer?: { id: string; name: string } | null; product?: { id: string; name: string } | null };

type Overview = {
  totals?: { totalUsers?: number; totalSellers?: number; totalBuyers?: number; totalProducts?: number; pendingProductApprovals?: number; totalOrders?: number; paidOrders?: number; verifiedGrossRevenue?: number; currency?: string; };
  charts?: { monthlySales?: Array<{ label: string; sales: number }>; monthlyRevenue?: Array<{ label: string; revenue: number }>; };
  topSellingProducts?: Array<{ productId: string; productName: string; unitsSold: number; grossSales: number }>;
  recentOrders?: Array<{ id: string; paymentStatus: string; total: number; currency: string; createdAt?: string | null }>;
};

type Paged<T> = { items: T[]; total: number; currentPage: number; totalPages: number; pageSize: number };

class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
    ...init,
  });
  const json: unknown = await res.json().catch(() => null);
  const obj = (json && typeof json === "object") ? (json as Record<string, unknown>) : null;
  if (!res.ok) {
    const msg = (obj && typeof obj.message === "string" && obj.message) || `Request failed (${res.status})`;
    throw new ApiRequestError(msg, res.status);
  }
  return ((obj && "data" in obj ? obj.data : json) as T);
}

function fmtMoney(n: unknown, currency = "USD") {
  const v = typeof n === "number" ? n : Number(n ?? 0);
  const safe = Number.isFinite(v) ? v : 0;
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(safe); } catch { return `$${safe.toFixed(2)}`; }
}
function fmtDate(v: unknown) { if (!v) return "-"; const d = new Date(String(v)); return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString(); }
function shortId(id: string) { if (!id) return "-"; return id.length > 12 ? `${id.slice(0, 8)}...${id.slice(-4)}` : id; }

function Pager({ page, totalPages, onPage, disabled }: { page: number; totalPages: number; onPage: (p: number) => void; disabled?: boolean }) {
  return (
    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <p className="text-xs text-muted-2">Page {page} of {Math.max(1, totalPages)}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1 || !!disabled} onClick={() => onPage(page - 1)}>Previous</Button>
        <Button size="sm" variant="outline" disabled={page >= totalPages || !!disabled} onClick={() => onPage(page + 1)}>Next</Button>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isPending, isAuthenticated, refetch: refetchSession } = useAuthSession();
  const tab = pickAdminTab(searchParams.get("tab"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionPending, setActionPending] = useState<string | null>(null);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, "BUYER" | "SELLER" | "ADMIN">>({});
  const [confirmAction, setConfirmAction] = useState<null | { kind: "block" | "unblock"; user: AdminUser }>(null);
  const [confirmDialog, setConfirmDialog] = useState<null | {
    title: string;
    description: string;
    confirmLabel: string;
    confirmingLabel?: string;
    confirmVariant?: "default" | "destructive" | "outline";
    actionKey: string;
    run: () => Promise<void>;
    successMessage: string;
    errorMessage?: string;
  }>(null);
  const [reasonDialog, setReasonDialog] = useState<null | {
    title: string;
    description: string;
    confirmLabel: string;
    confirmingLabel?: string;
    confirmVariant?: "default" | "destructive" | "outline";
    placeholder: string;
    actionKey: string;
    submit: (reason: string) => Promise<void>;
    successMessage: string;
    errorMessage?: string;
  }>(null);
  const [reasonText, setReasonText] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const reasonTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const authRedirectingRef = useRef(false);

  // Reason dialog: lock background scroll and focus the textarea while open.
  useEffect(() => {
    if (!reasonDialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    reasonTextareaRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [reasonDialog]);

  // Reason dialog: close on Escape (unless an action is in flight).
  useEffect(() => {
    if (!reasonDialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || actionPending) return;
      event.preventDefault();
      setReasonDialog(null);
      setReasonError(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [reasonDialog, actionPending]);

  async function handleApiAuthError(err: unknown): Promise<boolean> {
    const status = err instanceof ApiRequestError ? err.status : null;
    if (status !== 401 && status !== 403) return false;
    if (authRedirectingRef.current) return true;
    try {
      const result: unknown = await refetchSession();
      const sessionUser = (result as { data?: { user?: { role?: string; status?: string } } } | null | undefined)?.data?.user;
      const role = typeof sessionUser?.role === "string" ? sessionUser.role : (typeof user?.role === "string" ? user.role : null);
      const statusValue = typeof sessionUser?.status === "string" ? sessionUser.status : (typeof user?.status === "string" ? user.status : null);
      const isActiveAdmin = role === "ADMIN" && statusValue === "ACTIVE";
      if (status === 401 || !isActiveAdmin) {
        authRedirectingRef.current = true;
        const next = encodeURIComponent("/dashboard/admin");
        if (!sessionUser) {
          router.replace(`/admin/login?next=${next}`);
        } else if (role === "ADMIN") {
          router.replace(`/admin/login?next=${next}`);
        } else {
          router.replace(getDashboardPathForRole(role));
        }
        return true;
      }
    } catch {
      if (status === 401) {
        authRedirectingRef.current = true;
        router.replace("/admin/login?next=%2Fdashboard%2Fadmin");
        return true;
      }
    }
    return false;
  }

  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<Paged<AdminUser>>({ items: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });
  const [sellerApps, setSellerApps] = useState<SellerApp[]>([]);
  const [products, setProducts] = useState<Paged<AdminProduct>>({ items: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Paged<AdminOrder>>({ items: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });
  const [payments, setPayments] = useState<Paged<AdminPayment>>({ items: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });
  const [reviews, setReviews] = useState<Paged<AdminReview>>({ items: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });

  // filters
  const [userSearch, setUserSearch] = useState(""); const [userRole, setUserRole] = useState(""); const [userStatus, setUserStatus] = useState(""); const [userPage, setUserPage] = useState(1);
  const [productSearch, setProductSearch] = useState(""); const [productStatus, setProductStatus] = useState(""); const [productPage, setProductPage] = useState(1);
  const [orderSearch, setOrderSearch] = useState(""); const [orderStatus, setOrderStatus] = useState(""); const [orderFrom, setOrderFrom] = useState(""); const [orderTo, setOrderTo] = useState(""); const [orderPage, setOrderPage] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState(""); const [paymentFrom, setPaymentFrom] = useState(""); const [paymentTo, setPaymentTo] = useState(""); const [paymentPage, setPaymentPage] = useState(1);
  const [reviewVisibility, setReviewVisibility] = useState(""); const [reviewPage, setReviewPage] = useState(1);
  const [showOrderTechIds, setShowOrderTechIds] = useState(false);
  const [showPaymentTechIds, setShowPaymentTechIds] = useState(false);

  const [newCatName, setNewCatName] = useState(""); const [newCatSlug, setNewCatSlug] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) { router.replace("/admin/login?next=/dashboard/admin"); return; }
    if (user?.role !== "ADMIN") { router.replace(getDashboardPathForRole(user?.role)); }
  }, [isPending, isAuthenticated, user?.role, router]);

  function goTab(next: Tab) {
    setError(null);
    setNotice(null);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`/dashboard/admin?${params.toString()}`, { scroll: false });
  }

  async function load(current: Tab, overrides?: Record<string, string | number>) {
    if (current === "verifications" || current === "refunds") {
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (current === "overview" || current === "analytics") {
        setOverview(await api<Overview>("/api/dashboard/admin"));
      }
      if (current === "users") {
        const params = new URLSearchParams();
        params.set("page", String(overrides?.page ?? userPage));
        params.set("limit", "10");
        const search = String(overrides?.search ?? userSearch).trim();
        const role = String(overrides?.role ?? userRole);
        const status = String(overrides?.status ?? userStatus);
        if (search) params.set("search", search);
        if (role) params.set("role", role);
        if (status) params.set("status", status);
        const d = await api<{ users?: AdminUser[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number }>(`/api/users?${params.toString()}`);
        setUsers({ items: d?.users ?? [], total: d?.total ?? 0, currentPage: d?.currentPage ?? 1, totalPages: d?.totalPages ?? 1, pageSize: d?.pageSize ?? 10 });
      }
      if (current === "sellers") {
        const d = await api<SellerApp[] | { applications?: SellerApp[] }>("/api/seller-applications");
        const sellerObj = d as { applications?: SellerApp[] }; setSellerApps(Array.isArray(d) ? d : Array.isArray(sellerObj?.applications) ? sellerObj.applications : []);
      }
      if (current === "products") {
        const params = new URLSearchParams();
        params.set("page", String(overrides?.page ?? productPage));
        params.set("limit", "10");
        const search = String(overrides?.search ?? productSearch).trim();
        const status = String(overrides?.status ?? productStatus);
        if (search) params.set("search", search);
        if (status) params.set("status", status);
        const d = await api<{ products?: AdminProduct[]; items?: AdminProduct[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number } | AdminProduct[]>(`/api/admin/products?${params.toString()}`);
        const dObj = d as { products?: AdminProduct[]; items?: AdminProduct[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number };
        const items = Array.isArray(dObj?.products) ? dObj.products : Array.isArray(dObj?.items) ? dObj.items : Array.isArray(d) ? d : [];
        setProducts({ items, total: dObj?.total ?? items.length, currentPage: dObj?.currentPage ?? 1, totalPages: dObj?.totalPages ?? 1, pageSize: dObj?.pageSize ?? 10 });
      }
      if (current === "categories") {
        const d = await api<Category[] | { categories?: Category[] }>("/api/categories");
        const catObj = d as { categories?: Category[] }; setCategories(Array.isArray(d) ? d : Array.isArray(catObj.categories) ? catObj.categories : []);
      }
      if (current === "orders") {
        const params = new URLSearchParams();
        params.set("page", String(overrides?.page ?? orderPage));
        params.set("limit", "10");
        const search = String(overrides?.search ?? orderSearch).trim();
        const status = String(overrides?.status ?? orderStatus);
        const from = String(overrides?.from ?? orderFrom).trim();
        const to = String(overrides?.to ?? orderTo).trim();
        if (search) params.set("search", search);
        if (status) params.set("paymentStatus", status);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const d = await api<{ orders?: AdminOrder[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number }>(`/api/admin/orders?${params.toString()}`);
        setOrders({ items: d?.orders ?? [], total: d?.total ?? 0, currentPage: d?.currentPage ?? 1, totalPages: d?.totalPages ?? 1, pageSize: d?.pageSize ?? 10 });
      }
      if (current === "payments") {
        const params = new URLSearchParams();
        params.set("page", String(overrides?.page ?? paymentPage));
        params.set("limit", "10");
        const status = String(overrides?.status ?? paymentStatus);
        const from = String(overrides?.from ?? paymentFrom).trim();
        const to = String(overrides?.to ?? paymentTo).trim();
        if (status) params.set("status", status);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const d = await api<{ payments?: AdminPayment[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number }>(`/api/admin/payments?${params.toString()}`);
        setPayments({ items: d?.payments ?? [], total: d?.total ?? 0, currentPage: d?.currentPage ?? 1, totalPages: d?.totalPages ?? 1, pageSize: d?.pageSize ?? 10 });
      }
      if (current === "reviews") {
        const params = new URLSearchParams();
        params.set("page", String(overrides?.page ?? reviewPage));
        params.set("limit", "10");
        const visibility = String(overrides?.visibility ?? reviewVisibility);
        if (visibility) params.set("visibilityStatus", visibility);
        const d = await api<{ reviews?: AdminReview[]; total?: number; currentPage?: number; totalPages?: number; pageSize?: number }>(`/api/reviews/admin?${params.toString()}`);
        setReviews({ items: d?.reviews ?? [], total: d?.total ?? 0, currentPage: d?.currentPage ?? 1, totalPages: d?.totalPages ?? 1, pageSize: d?.pageSize ?? 10 });
      }
    } catch (e: unknown) {
      const handled = await handleApiAuthError(e);
      if (!handled) setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "ADMIN") return;
    const t = setTimeout(() => { void load(tab); }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, isAuthenticated, user?.role]);

  async function act(key: string, fn: () => Promise<void>, success: string, errorFallback = "Action failed.") {
    if (actionPending) return;
    setError(null); setNotice(null); setActionPending(key);
    try {
      await fn();
      setNotice(success);
      toast.success(success);
      await load(tab);
    }
    catch (e: unknown) {
      const handled = await handleApiAuthError(e);
      if (handled) return;
      const msg = e instanceof Error && e.message ? e.message : errorFallback;
      if (msg !== "Action cancelled.") {
        setError(msg);
        toast.error(msg);
      }
    }
    finally { setActionPending(null); }
  }

  function getRoleDraft(u: AdminUser): "BUYER" | "SELLER" | "ADMIN" {
    const draft = roleDrafts[u.id];
    if (draft === "BUYER" || draft === "SELLER" || draft === "ADMIN") return draft;
    if (u.role === "SELLER" || u.role === "ADMIN") return u.role;
    return "BUYER";
  }

  async function saveUserRole(u: AdminUser) {
    const nextRole = getRoleDraft(u);
    if (nextRole === u.role) {
      toast.error("Select a different role before saving.");
      return;
    }
    await act(
      `user-role:${u.id}`,
      () => api(`/api/users/${u.id}/role`, { method: "PATCH", body: JSON.stringify({ role: nextRole }) }),
      "User role updated successfully.",
      "Failed to update user role."
    );
  }

  async function confirmUserStatusChange() {
    if (!confirmAction) return;
    const { kind, user: target } = confirmAction;
    const nextStatus = kind === "block" ? "BLOCKED" : "ACTIVE";
    setConfirmAction(null);
    await act(
      `user-status:${target.id}`,
      () => api(`/api/users/${target.id}/status`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) }),
      kind === "block" ? "User blocked successfully." : "User unblocked successfully.",
      kind === "block" ? "Failed to block user." : "Failed to unblock user."
    );
  }

  if (isPending) return <div className="container-shell py-10"><Skeleton className="h-10 w-64" /><Skeleton className="mt-4 h-64 w-full" /></div>;
  if (!isAuthenticated || user?.role !== "ADMIN") return null;


  const pagerDisabled = loading || !!actionPending;

  // Derived chart data - only from fields actually returned by /api/dashboard/admin.
  const currency = overview?.totals?.currency || "USD";
  const salesSeries = (overview?.charts?.monthlySales ?? []).map((r) => ({ label: r.label, value: r.sales }));
  const revenueSeries = (overview?.charts?.monthlyRevenue ?? []).map((r) => ({ label: r.label, value: r.revenue }));
  const statusColors: Record<string, string> = { PAID: "#3b82f6", PENDING_PAYMENT: "#8b5cf6", FAILED: "#ef4444", CANCELLED: "#64748b", REFUNDED: "#f59e0b" };
  const recentOrderStatusData = Object.entries(
    (overview?.recentOrders ?? []).reduce<Record<string, number>>((acc, o) => {
      acc[o.paymentStatus] = (acc[o.paymentStatus] ?? 0) + 1;
      return acc;
    }, {}),
  ).map(([label, value]) => ({ label, value, color: statusColors[label] ?? "#a855f7" }));
  const topProductsData = (overview?.topSellingProducts ?? []).map((p) => ({
    label: p.productName,
    value: p.grossSales,
    meta: `${p.unitsSold} units · ${fmtMoney(p.grossSales, currency)}`,
  }));
  const recentActivities = (overview?.recentOrders ?? [])
    .flatMap((o) => {
      const meta = `${fmtMoney(o.total, o.currency || currency)} · ${fmtDate(o.createdAt)}`;
      const items: { id: string; kind: "order" | "payment"; title: string; meta: string }[] = [{ id: `order-${o.id}`, kind: "order", title: `New order ${shortId(o.id)}`, meta }];
      if (o.paymentStatus === "PAID") items.push({ id: `paid-${o.id}`, kind: "payment", title: `Payment completed for ${shortId(o.id)}`, meta });
      return items;
    })
    .slice(0, 6);
  const managementItems: { label: string; value: number; tab: Tab; cta: string; icon: typeof Users }[] = [
    { label: "Pending product approvals", value: overview?.totals?.pendingProductApprovals ?? 0, tab: "products", cta: "Review products", icon: Clock3 },
    { label: "Seller verification", value: overview?.totals?.totalSellers ?? 0, tab: "verifications", cta: "Open verifications", icon: ShieldCheck },
    { label: "Paid orders", value: overview?.totals?.paidOrders ?? 0, tab: "orders", cta: "View orders", icon: ShoppingBag },
    { label: "Payment review", value: overview?.totals?.paidOrders ?? 0, tab: "payments", cta: "Review payments", icon: CreditCard },
  ];

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "sellers", label: "Sellers", icon: Store },
    { id: "verifications", label: "Seller Verifications", icon: ShieldCheck },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: Boxes },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "refunds", label: "Refunds", icon: RotateCcw },
    { id: "reviews", label: "Reviews", icon: MessageSquare },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "profile", label: "My Profile", icon: UserCircle2 },
  ];

  return (
    <DashboardSidebarProvider>
      <div className="dashboard-glass min-h-[calc(100dvh-4rem)] bg-background lg:flex">
        <DashboardSidebar>
          <DashboardSidebarHeader>
            <DashboardBrand subtitle="Admin dashboard" />
          </DashboardSidebarHeader>
          <DashboardSidebarContent>
            <DashboardSidebarGroupLabel>Management</DashboardSidebarGroupLabel>
            <DashboardSidebarNav items={navItems} activeId={tab} onSelect={(id) => { if (id === "profile") { router.push("/dashboard/profile"); return; } goTab(id as Tab); }} />
          </DashboardSidebarContent>
          <DashboardSidebarFooter>
            <p className="text-xs text-muted">Administration</p>
          </DashboardSidebarFooter>
        </DashboardSidebar>

        <DashboardSidebarInset>
          <div className="container-shell py-6 pb-24 sm:py-8 sm:pb-8">
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DashboardSidebarTrigger className="shrink-0" />
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => void load(tab)} disabled={loading || !!actionPending}>Refresh</Button>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand">Admin</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Dashboard</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Manage users, sellers, products, categories, orders, payments, refunds, and reviews.</p>
              </div>
            </div>

      {error ? <Alert variant="destructive" className="mb-4"><AlertTitle>Error</AlertTitle><AlertDescription className="break-words">{error}</AlertDescription></Alert> : null}
      {notice ? <Alert className="mb-4"><AlertTitle>Success</AlertTitle><AlertDescription className="break-words">{notice}</AlertDescription></Alert> : null}
      {loading ? <div className="space-y-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div> : null}

      {!loading && tab === "overview" && overview && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminKpiCard label="Total users" value={String(overview.totals?.totalUsers ?? 0)} icon={Users} tone="blue" />
            <AdminKpiCard label="Sellers" value={String(overview.totals?.totalSellers ?? 0)} icon={Store} tone="violet" />
            <AdminKpiCard label="Buyers" value={String(overview.totals?.totalBuyers ?? 0)} icon={UserCheck} tone="slate" />
            <AdminKpiCard label="Products" value={String(overview.totals?.totalProducts ?? 0)} icon={Package} tone="amber" />
            <AdminKpiCard label="Pending approvals" value={String(overview.totals?.pendingProductApprovals ?? 0)} icon={Clock3} tone="rose" description="Products awaiting review" />
            <AdminKpiCard label="Orders" value={String(overview.totals?.totalOrders ?? 0)} icon={ShoppingBag} tone="blue" sparkline={salesSeries.length > 1 ? salesSeries.map((d) => d.value) : undefined} />
            <AdminKpiCard label="Paid orders" value={String(overview.totals?.paidOrders ?? 0)} icon={PackageCheck} tone="emerald" />
            <AdminKpiCard label="Verified gross revenue" value={fmtMoney(overview.totals?.verifiedGrossRevenue, currency)} icon={DollarSign} tone="emerald" description="From paid orders" sparkline={revenueSeries.length > 1 ? revenueSeries.map((d) => d.value) : undefined} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <AdminChartCard title="Sales performance" description="Paid units by month.">
              <GlassBarChart data={salesSeries} ariaLabel="Monthly paid sales" emptyLabel="No monthly sales data yet." />
            </AdminChartCard>
            <AdminChartCard title="Revenue snapshot" description="Verified revenue by month.">
              <GlassAreaChart
                data={revenueSeries}
                valueFormatter={(v) => fmtMoney(v, currency)}
                axisFormatter={(v) => compactMoney(v, currency)}
                ariaLabel="Monthly paid revenue"
                emptyLabel="No monthly revenue data yet."
              />
            </AdminChartCard>
            <AdminChartCard title="Recent order mix" description="Payment status of the latest orders." className="lg:col-span-2 xl:col-span-1">
              <GlassDonutChart data={recentOrderStatusData} centerLabel="Orders" ariaLabel="Recent orders by payment status" emptyLabel="No recent orders to summarize yet." />
            </AdminChartCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="min-w-0">
              <CardHeader><CardTitle className="text-base">Management overview</CardTitle><CardDescription>Jump straight into the work that needs attention.</CardDescription></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {managementItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex flex-col gap-2 rounded-xl border border-border/70 bg-surface-muted/10 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                        <span className="text-xl font-semibold tabular-nums text-foreground">{item.value}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <Button size="sm" variant="outline" className="mt-auto self-start" onClick={() => goTab(item.tab)}>{item.cta}</Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader><CardTitle className="text-base">Recent activity</CardTitle><CardDescription>Derived from the latest platform orders.</CardDescription></CardHeader>
              <CardContent>
                {recentActivities.length === 0 ? (
                  <p className="py-4 text-sm text-muted">No recent activity yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {recentActivities.map((activity) => (
                      <li key={activity.id} className="flex items-start gap-3">
                        <span className={cn("mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", activity.kind === "payment" ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-500")}>
                          {activity.kind === "payment" ? <CreditCard className="h-4 w-4" aria-hidden="true" /> : <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0">
                          <p className="break-words text-sm text-foreground">{activity.title}</p>
                          <p className="break-words text-xs text-muted-2">{activity.meta}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader><CardTitle>Recent orders</CardTitle><CardDescription>Latest platform orders.</CardDescription></CardHeader>
            <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Created</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {(overview.recentOrders ?? []).map((o) => <tr key={o.id} className="border-b align-top last:border-0"><td className="py-2 pr-3 font-mono text-xs"><span className="break-all" title={o.id}>{shortId(o.id)}</span></td><td className="py-2 pr-3"><Badge tone={o.paymentStatus === "PAID" ? "success" : o.paymentStatus === "PENDING_PAYMENT" ? "warning" : o.paymentStatus === "FAILED" || o.paymentStatus === "CANCELLED" ? "danger" : "neutral"}>{o.paymentStatus}</Badge></td><td className="py-2 pr-3 whitespace-nowrap tabular-nums">{fmtMoney(o.total, o.currency || "USD")}</td><td className="py-2 pr-3">{fmtDate(o.createdAt)}</td><td className="py-2"><Button size="sm" variant="outline" onClick={() => { setOrderSearch(o.id); setOrderPage(1); goTab("orders"); }}>View</Button></td></tr>)}
                  {(overview.recentOrders ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No orders yet.</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && tab === "users" && (
        <Card>
          <CardHeader><CardTitle>User management</CardTitle><CardDescription>Search, filter, manage roles, and block or unblock accounts. Admin accounts and your own account are protected.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px_auto_auto]">
              <Input className="min-w-0" placeholder="Search name or email" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm" value={userRole} onChange={(e) => setUserRole(e.target.value)} aria-label="Filter by role"><option value="">All roles</option><option value="BUYER">BUYER</option><option value="SELLER">SELLER</option><option value="ADMIN">ADMIN</option></select>
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm" value={userStatus} onChange={(e) => setUserStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option value="ACTIVE">ACTIVE</option><option value="BLOCKED">BLOCKED</option></select>
              <Button variant="outline" onClick={() => { setUserPage(1); void load("users", { page: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setUserSearch(""); setUserRole(""); setUserStatus(""); setUserPage(1); void load("users", { page: 1, search: "", role: "", status: "" }); }}>Clear</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Role</th><th className="py-2 pr-3">Status</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {users.items.map((u) => {
                    const isSelf = user?.id === u.id;
                    const isAdminAccount = u.role === "ADMIN";
                    const isProtected = isSelf || isAdminAccount;
                    const statusPending = actionPending === `user-status:${u.id}`;
                    const rolePending = actionPending === `user-role:${u.id}`;
                    const draftRole = getRoleDraft(u);
                    const canSaveRole = !isProtected && !actionPending && draftRole !== u.role;
                    const nextStatus = u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
                    return (
                      <tr key={u.id} className="border-b align-top last:border-0">
                        <td className="py-3 pr-3"><div className="font-medium text-foreground">{u.name}</div>{isSelf ? <div className="mt-1 text-xs text-muted">Your account</div> : null}</td>
                        <td className="py-3 pr-3 text-muted">{u.email}</td>
                        <td className="py-3 pr-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={u.role === "ADMIN" ? "warning" : u.role === "SELLER" ? "brand" : "neutral"}>{u.role}</Badge>
                            {!isProtected ? (
                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  className="h-9 rounded-md border border-border bg-surface px-2 text-sm text-foreground"
                                  value={draftRole}
                                  disabled={!!actionPending}
                                  onChange={(e) => {
                                    const value = e.target.value === "ADMIN" ? "ADMIN" : e.target.value === "SELLER" ? "SELLER" : "BUYER";
                                    setRoleDrafts((prev) => ({ ...prev, [u.id]: value }));
                                  }}
                                  aria-label={`Change role for ${u.email}`}
                                >
                                  <option value="BUYER">BUYER</option>
                                  <option value="SELLER">SELLER</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                                <Button size="sm" variant="outline" disabled={!canSaveRole} onClick={() => void saveUserRole(u)}>
                                  {rolePending ? "Saving..." : "Save"}
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted">Role locked</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-3"><Badge tone={u.status === "ACTIVE" ? "success" : "danger"}>{u.status}</Badge></td>
                        <td className="py-3">
                          {!isProtected ? (
                            <Button
                              size="sm"
                              variant={nextStatus === "BLOCKED" ? "outline" : "default"}
                              disabled={!!actionPending}
                              onClick={() => setConfirmAction({ kind: nextStatus === "BLOCKED" ? "block" : "unblock", user: u })}
                            >
                              {statusPending ? "Saving..." : nextStatus === "BLOCKED" ? "Block" : "Unblock"}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">Protected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {users.items.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No users found.</td></tr>}
                </tbody>
              </table>
            </div>
            <Pager page={users.currentPage} totalPages={users.totalPages} disabled={pagerDisabled} onPage={(p) => { setUserPage(p); void load("users", { page: p }); }} />
          </CardContent>
        </Card>
      )}

      {!loading && tab === "verifications" && (
        <AdminSellerVerificationsPanel />
      )}
      {!loading && tab === "refunds" && (
        <AdminRefundsPanel />
      )}

      {!loading && tab === "sellers" && (
        <Card>
          <CardHeader><CardTitle>Seller management</CardTitle><CardDescription>Review seller applications.</CardDescription></CardHeader>
          <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Store</th><th className="py-2 pr-3">Applicant</th><th className="py-2 pr-3">Status</th><th className="py-2">Actions</th></tr></thead>
              <tbody>
                {sellerApps.map((a) => {
                  const pending = actionPending === `seller:${a.id}`;
                  return (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="py-2 pr-3"><div className="font-medium text-foreground">{a.storeName}</div>{a.storeDescription ? <div className="max-w-md text-xs text-muted">{a.storeDescription}</div> : null}</td>
                      <td className="py-2 pr-3">{a.applicant?.email ?? a.applicant?.name ?? a.applicantId ?? "-"}</td>
                      <td className="py-2 pr-3">{a.status}</td>
                      <td className="py-2">{a.status === "PENDING" ? <div className="flex flex-wrap gap-2"><Button size="sm" disabled={!!actionPending} onClick={() => setConfirmDialog({ title: "Approve seller application?", description: "This will approve the seller application and allow the applicant to proceed as a seller (subject to existing backend rules).", confirmLabel: "Approve", confirmingLabel: "Approving...", confirmVariant: "default", actionKey: `seller:${a.id}`, run: () => api(`/api/seller-applications/${a.id}/approve`, { method: "PATCH" }), successMessage: "Seller application approved." })}>{pending ? "..." : "Approve"}</Button><Button size="sm" variant="outline" disabled={!!actionPending} onClick={() => setConfirmDialog({ title: "Reject seller application?", description: "This will reject the seller application. The applicant will not be approved by this action.", confirmLabel: "Reject", confirmingLabel: "Rejecting...", confirmVariant: "destructive", actionKey: `seller:${a.id}`, run: () => api(`/api/seller-applications/${a.id}/reject`, { method: "PATCH" }), successMessage: "Seller application rejected." })}>Reject</Button></div> : <span className="text-xs text-muted">No actions</span>}</td>
                    </tr>
                  );
                })}
                {sellerApps.length === 0 && <tr><td className="py-3 text-muted" colSpan={4}>No seller applications found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "products" && (
        <Card>
          <CardHeader><CardTitle>Product approval</CardTitle><CardDescription>Search, filter, and moderate products. Rejection requires a reason.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px_auto_auto]">
              <Input className="min-w-0" placeholder="Search product or seller" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm" value={productStatus} onChange={(e) => setProductStatus(e.target.value)}><option value="">All statuses</option><option value="PENDING">PENDING</option><option value="APPROVED">APPROVED</option><option value="REJECTED">REJECTED</option><option value="ARCHIVED">ARCHIVED</option></select>
              <Button variant="outline" onClick={() => { setProductPage(1); void load("products", { page: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setProductSearch(""); setProductStatus(""); setProductPage(1); void load("products", { page: 1, search: "", status: "" }); }}>Clear</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Category</th><th className="py-2 pr-3">Seller</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Price</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {products.items.map((p) => {
                    const pending = actionPending === `product:${p.id}`;
                    return (
                      <tr key={p.id} className="border-b align-top last:border-0">
                        <td className="py-2 pr-3"><div className="font-medium text-foreground">{p.name}</div>{p.rejectionReason ? <div className="mt-1 text-xs text-muted">Reason: {p.rejectionReason}</div> : null}</td>
                        <td className="py-2 pr-3">{p.category?.name ?? <span className="text-muted-2">-</span>}</td>
                        <td className="py-2 pr-3">{p.seller?.email ?? p.seller?.name ?? <span className="text-muted-2">-</span>}</td>
                        <td className="py-2 pr-3">{p.status}</td>
                        <td className="py-2 pr-3">{fmtMoney(p.regularPrice, p.currency || "USD")}</td>
                        <td className="py-2"><div className="flex flex-wrap gap-2">
                          {p.status === "PENDING" && <Button size="sm" disabled={!!actionPending} onClick={() => setConfirmDialog({ title: "Approve this product?", description: "This will approve the product and make it available according to existing marketplace rules.", confirmLabel: "Approve", confirmingLabel: "Approving...", confirmVariant: "default", actionKey: `product:${p.id}`, run: () => api(`/api/admin/products/${p.id}/approve`, { method: "PATCH" }), successMessage: "Product approved." })}>{pending ? "..." : "Approve"}</Button>}
                           {p.status === "PENDING" && <Button size="sm" variant="outline" disabled={!!actionPending} onClick={() => { setReasonText(""); setReasonError(null); setReasonDialog({ title: "Reject product", description: "Provide a rejection reason. The seller will see this reason.", confirmLabel: "Reject product", confirmingLabel: "Rejecting...", confirmVariant: "destructive", placeholder: "Enter rejection reason...", actionKey: `product:${p.id}`, submit: (reason: string) => api(`/api/admin/products/${p.id}/reject`, { method: "PATCH", body: JSON.stringify({ rejectionReason: reason }) }), successMessage: "Product rejected." }); }}>Reject</Button>}
                           {p.status !== "ARCHIVED" && <Button size="sm" variant="ghost" disabled={!!actionPending} onClick={() => setConfirmDialog({ title: "Archive this product?", description: "Archived products are removed from the active catalog. You can only archive when allowed by the current product state.", confirmLabel: "Archive", confirmingLabel: "Archiving...", confirmVariant: "destructive", actionKey: `product:${p.id}`, run: () => api(`/api/admin/products/${p.id}/archive`, { method: "PATCH" }), successMessage: "Product archived." })}>Archive</Button>}
                        </div></td>
                      </tr>
                    );
                  })}
                  {products.items.length === 0 && <tr><td className="py-3 text-muted" colSpan={6}>No products found.</td></tr>}
                </tbody>
              </table>
            </div>
            <Pager page={products.currentPage} totalPages={products.totalPages} disabled={pagerDisabled} onPage={(p) => { setProductPage(p); void load("products", { page: p }); }} />
          </CardContent>
        </Card>
      )}

      {!loading && tab === "categories" && (
        <Card>
          <CardHeader><CardTitle>Category management</CardTitle><CardDescription>Create and manage categories.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Input className="min-w-0 sm:flex-1" placeholder="Category name" aria-label="New category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
              <Input className="min-w-0 sm:flex-1" placeholder="slug-example" aria-label="New category slug" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} />
              <Button className="sm:shrink-0" disabled={!!actionPending} onClick={() => void act("category:create", async () => { const name = newCatName.trim(); const slug = newCatSlug.trim(); if (!name || !slug) throw new Error("Category name and slug are required."); await api("/api/categories", { method: "POST", body: JSON.stringify({ name, slug }) }); setNewCatName(""); setNewCatSlug(""); }, "Category created.")}>Create</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Slug</th><th className="py-2 pr-3">Active</th><th className="py-2">Action</th></tr></thead>
                <tbody>
                  {categories.map((c) => { const id = c.id ?? c._id ?? ""; return (
                    <tr key={String(id)} className="border-b align-top last:border-0">
                      <td className="py-2 pr-3 break-words">{c.name}</td><td className="py-2 pr-3 break-words">{c.slug}</td><td className="py-2 pr-3">{String(c.isActive)}</td>
                      <td className="py-2">{c.isActive ? <Button size="sm" variant="outline" disabled={!!actionPending} onClick={() => setConfirmDialog({ title: "Deactivate this category?", description: "This will deactivate the category. Existing data remains unchanged, but the category will no longer be active.", confirmLabel: "Deactivate", confirmingLabel: "Deactivating...", confirmVariant: "destructive", actionKey: `cat:${String(id)}`, run: () => api(`/api/categories/${id}/deactivate`, { method: "PATCH" }), successMessage: "Category deactivated." })}>Deactivate</Button> : <span className="text-xs text-muted">Inactive</span>}</td>
                    </tr>
                  ); })}
                  {categories.length === 0 && <tr><td className="py-3 text-muted" colSpan={4}>No categories found.</td></tr>}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "orders" && (
        <Card>
          <CardHeader><CardTitle>Order management</CardTitle><CardDescription>Read-only orders. Search by Order ID or buyer email, filter by status/date, and review safe order details.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px_180px_auto_auto]">
              <Input className="min-w-0" placeholder="Search Order ID or buyer email" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} aria-label="Search orders by order ID or buyer email" />
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm" value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)} aria-label="Order payment status filter"><option value="">All statuses</option><option value="PENDING_PAYMENT">PENDING_PAYMENT</option><option value="PAID">PAID</option><option value="FAILED">FAILED</option><option value="CANCELLED">CANCELLED</option><option value="REFUNDED">REFUNDED</option></select>
              <Input className="min-w-0" type="date" value={orderFrom} onChange={(e) => setOrderFrom(e.target.value)} aria-label="Orders from date" />
              <Input className="min-w-0" type="date" value={orderTo} onChange={(e) => setOrderTo(e.target.value)} aria-label="Orders to date" />
              <Button variant="outline" onClick={() => { if (orderFrom && orderTo && orderFrom > orderTo) { const msg = "Orders date range is invalid: 'From' must be before or equal to 'To'."; setError(msg); toast.error(msg); return; } setError(null); setOrderPage(1); void load("orders", { page: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setOrderSearch(""); setOrderStatus(""); setOrderFrom(""); setOrderTo(""); setOrderPage(1); void load("orders", { page: 1, search: "", status: "", from: "", to: "" }); }}>Clear</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Items</th><th className="py-2 pr-3">Created</th><th className="py-2">Details</th></tr></thead>
                <tbody>
                  {orders.items.map((o) => (
                    <tr key={o.id} className="border-b last:border-0"><td className="py-2 pr-3 font-mono text-xs" title={o.id}>{shortId(o.id)}</td><td className="py-2 pr-3">{o.paymentStatus}</td><td className="py-2 pr-3">{fmtMoney(o.total, o.currency || "USD")}</td><td className="py-2 pr-3">{o.itemCount ?? "-"}</td><td className="py-2 pr-3">{fmtDate(o.createdAt)}</td><td className="py-2"><Button size="sm" variant="outline" onClick={() => { setSelectedOrder(o); setShowOrderTechIds(false); }}>View</Button></td></tr>
                  ))}
                  {orders.items.length === 0 && <tr><td className="py-3 text-muted" colSpan={6}>No orders found.</td></tr>}
                </tbody>
              </table>
            </div>
            <Pager page={orders.currentPage} totalPages={orders.totalPages} disabled={pagerDisabled} onPage={(p) => { setOrderPage(p); void load("orders", { page: p }); }} />
            {selectedOrder && (
              <div className="mt-4 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="font-medium text-foreground">Order details</p><Button size="sm" variant="ghost" onClick={() => setSelectedOrder(null)}>Close</Button></div>
                <div className="grid gap-2 sm:grid-cols-2"><p><span className="text-muted">Order:</span> <span className="font-mono text-xs">{shortId(selectedOrder.id)}</span></p><p><span className="text-muted">Status:</span> {selectedOrder.paymentStatus}</p><p><span className="text-muted">Total:</span> {fmtMoney(selectedOrder.total, selectedOrder.currency || "USD")}</p><p><span className="text-muted">Items:</span> {selectedOrder.itemCount ?? "-"}</p><p><span className="text-muted">Created:</span> {fmtDate(selectedOrder.createdAt)}</p><p><span className="text-muted">Paid at:</span> {fmtDate(selectedOrder.paidAt)}</p></div>
                <div className="mt-3">
                  <Button size="sm" variant="ghost" className="h-auto min-h-9 whitespace-normal" onClick={() => setShowOrderTechIds((v) => !v)}>{showOrderTechIds ? "Hide technical IDs" : "Show technical IDs"}</Button>
                  {showOrderTechIds && (
                    <div className="mt-2 grid gap-2 rounded-lg border border-border/80 bg-surface p-3 text-xs sm:grid-cols-2">
                      <p><span className="text-muted">Order ID:</span> <span className="font-mono break-all">{selectedOrder.id}</span></p>
                      <p><span className="text-muted">Buyer ID:</span> <span className="font-mono break-all">{selectedOrder.buyerId}</span></p>
                      <p><span className="text-muted">Payment ID:</span> <span className="font-mono break-all">{selectedOrder.paymentId ?? "-"}</span></p>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-2">Read-only view. No order/payment status mutation actions are available.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && tab === "payments" && (
        <Card>
          <CardHeader><CardTitle>Payment management</CardTitle><CardDescription>Read-only payments. Stripe identifiers are hidden. No manual payment verification/refund actions.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[180px_180px_180px_auto_auto]">
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} aria-label="Payment status filter"><option value="">All statuses</option><option value="INITIATED">INITIATED</option><option value="PENDING">PENDING</option><option value="SUCCEEDED">SUCCEEDED</option><option value="FAILED">FAILED</option><option value="CANCELLED">CANCELLED</option><option value="EXPIRED">EXPIRED</option><option value="REFUNDED">REFUNDED</option></select>
              <Input className="min-w-0" type="date" value={paymentFrom} onChange={(e) => setPaymentFrom(e.target.value)} aria-label="Payments from date" />
              <Input className="min-w-0" type="date" value={paymentTo} onChange={(e) => setPaymentTo(e.target.value)} aria-label="Payments to date" />
              <Button variant="outline" onClick={() => { if (paymentFrom && paymentTo && paymentFrom > paymentTo) { const msg = "Payments date range is invalid: 'From' must be before or equal to 'To'."; setError(msg); toast.error(msg); return; } setError(null); setPaymentPage(1); void load("payments", { page: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setPaymentStatus(""); setPaymentFrom(""); setPaymentTo(""); setPaymentPage(1); void load("payments", { page: 1, status: "", from: "", to: "" }); }}>Clear</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Amount</th><th className="py-2 pr-3">Provider</th><th className="py-2 pr-3">Created</th><th className="py-2">Details</th></tr></thead>
                <tbody>
                  {payments.items.map((p) => (
                    <tr key={p.id} className="border-b last:border-0"><td className="py-2 pr-3">{p.status}</td><td className="py-2 pr-3">{fmtMoney(p.amount, p.currency || "USD")}</td><td className="py-2 pr-3">{p.provider ?? "-"}</td><td className="py-2 pr-3">{fmtDate(p.createdAt)}</td><td className="py-2"><Button size="sm" variant="outline" onClick={() => { setSelectedPayment(p); setShowPaymentTechIds(false); }}>View</Button></td></tr>
                  ))}
                  {payments.items.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No payments found.</td></tr>}
                </tbody>
              </table>
            </div>
            <Pager page={payments.currentPage} totalPages={payments.totalPages} disabled={pagerDisabled} onPage={(p) => { setPaymentPage(p); void load("payments", { page: p }); }} />
            {selectedPayment && (
              <div className="mt-4 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="font-medium text-foreground">Payment details (safe fields)</p><Button size="sm" variant="ghost" onClick={() => setSelectedPayment(null)}>Close</Button></div>
                <div className="grid gap-2 sm:grid-cols-2"><p><span className="text-muted">Status:</span> {selectedPayment.status}</p><p><span className="text-muted">Provider:</span> {selectedPayment.provider ?? "-"}</p><p><span className="text-muted">Amount:</span> {fmtMoney(selectedPayment.amount, selectedPayment.currency || "USD")}</p><p><span className="text-muted">Currency:</span> {selectedPayment.currency || "USD"}</p><p><span className="text-muted">Created:</span> {fmtDate(selectedPayment.createdAt)}</p><p><span className="text-muted">Verified at:</span> {fmtDate(selectedPayment.verifiedAt)}</p><p><span className="text-muted">Paid at:</span> {fmtDate(selectedPayment.paidAt)}</p></div>
                <div className="mt-3">
                  <Button size="sm" variant="ghost" className="h-auto min-h-9 whitespace-normal" onClick={() => setShowPaymentTechIds((v) => !v)}>{showPaymentTechIds ? "Hide technical IDs" : "Show technical IDs"}</Button>
                  {showPaymentTechIds && (
                    <div className="mt-2 grid gap-2 rounded-lg border border-border/80 bg-surface p-3 text-xs sm:grid-cols-2">
                      <p><span className="text-muted">Payment ID:</span> <span className="font-mono break-all">{selectedPayment.id}</span></p>
                      <p><span className="text-muted">Order ID:</span> <span className="font-mono break-all">{selectedPayment.orderId}</span></p>
                      <p><span className="text-muted">Buyer ID:</span> <span className="font-mono break-all">{selectedPayment.buyerId ?? "-"}</span></p>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-2">Stripe/session identifiers and secrets are intentionally not shown. No manual payment actions.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && tab === "reviews" && (
        <Card>
          <CardHeader><CardTitle>Review management</CardTitle><CardDescription>Moderate reviews. Removal requires a reason (server-audited). Visibility changes are confirmed.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <select className="h-10 min-w-0 w-full rounded-md border border-border bg-surface px-3 text-sm sm:w-auto" value={reviewVisibility} onChange={(e) => setReviewVisibility(e.target.value)}><option value="">All visibility</option><option value="VISIBLE">VISIBLE</option><option value="HIDDEN">HIDDEN</option></select>
              <Button variant="outline" onClick={() => { setReviewPage(1); void load("reviews", { page: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setReviewVisibility(""); setReviewPage(1); void load("reviews", { page: 1, visibility: "" }); }}>Clear</Button>
            </div>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Reviewer</th><th className="py-2 pr-3">Rating</th><th className="py-2 pr-3">Comment</th><th className="py-2 pr-3">Visibility</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {reviews.items.map((r) => {
                    const pending = actionPending === `review:${r.id}`;
                    return (
                      <tr key={r.id} className="border-b align-top last:border-0">
                        <td className="py-2 pr-3"><div className="font-medium text-foreground">{r.product?.name ?? "Unknown product"}</div>{!r.product?.name ? <div className="mt-1 text-xs text-muted-2">Product unavailable</div> : null}</td>
                        <td className="py-2 pr-3">{r.reviewer?.name ?? "Unknown reviewer"}</td>
                        <td className="py-2 pr-3">{r.rating}/5</td>
                        <td className="py-2 pr-3 max-w-md"><div>{r.comment || <span className="text-muted">No comment</span>}</div><div className="mt-1 text-xs text-muted-2">{fmtDate(r.createdAt)}</div></td>
                        <td className="py-2 pr-3">{r.visibilityStatus}</td>
                        <td className="py-2"><div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" disabled={!!actionPending} onClick={() => { const next = r.visibilityStatus === "VISIBLE" ? "HIDDEN" : "VISIBLE"; setConfirmDialog({ title: next === "HIDDEN" ? "Hide this review?" : "Show this review?", description: next === "HIDDEN" ? "This review will be hidden from public product pages." : "This review will be visible on public product pages.", confirmLabel: next === "HIDDEN" ? "Hide review" : "Show review", confirmingLabel: next === "HIDDEN" ? "Hiding..." : "Showing...", confirmVariant: next === "HIDDEN" ? "destructive" : "default", actionKey: `review:${r.id}`, run: () => api(`/api/reviews/${r.id}/visibility`, { method: "PATCH", body: JSON.stringify({ visibilityStatus: next }) }), successMessage: "Review visibility updated." }); }}>{pending ? "..." : (r.visibilityStatus === "VISIBLE" ? "Hide" : "Show")}</Button>
                           <Button size="sm" variant="destructive" disabled={!!actionPending} onClick={() => { setReasonText(""); setReasonError(null); setReasonDialog({ title: "Remove review", description: "Enter a moderation reason. This action will remove the review from normal visibility.", confirmLabel: "Remove review", confirmingLabel: "Removing...", confirmVariant: "destructive", placeholder: "Enter moderation reason...", actionKey: `review:${r.id}`, submit: (reason: string) => api(`/api/reviews/admin/${r.id}`, { method: "DELETE", body: JSON.stringify({ reason }) }), successMessage: "Review removed." }); }}>Remove</Button>
                        </div></td>
                      </tr>
                    );
                  })}
                  {reviews.items.length === 0 && <tr><td className="py-3 text-muted" colSpan={6}>No reviews found.</td></tr>}
                </tbody>
              </table>
            </div>
            <Pager page={reviews.currentPage} totalPages={reviews.totalPages} disabled={pagerDisabled} onPage={(p) => { setReviewPage(p); void load("reviews", { page: p }); }} />
          </CardContent>
        </Card>
      )}

      {!loading && tab === "analytics" && overview && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminKpiCard label="Verified gross revenue" value={fmtMoney(overview.totals?.verifiedGrossRevenue, currency)} icon={DollarSign} tone="emerald" description="From paid orders" />
            <AdminKpiCard label="Paid orders" value={String(overview.totals?.paidOrders ?? 0)} icon={PackageCheck} tone="blue" sparkline={salesSeries.length > 1 ? salesSeries.map((d) => d.value) : undefined} />
            <AdminKpiCard label="Total orders" value={String(overview.totals?.totalOrders ?? 0)} icon={ShoppingBag} tone="violet" />
            <AdminKpiCard label="Products" value={String(overview.totals?.totalProducts ?? 0)} icon={Package} tone="amber" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <AdminChartCard title="Monthly sales" description="Paid units per month.">
              <GlassBarChart data={salesSeries} height={240} ariaLabel="Monthly sales bar chart" emptyLabel="No monthly sales data yet." />
            </AdminChartCard>
            <AdminChartCard title="Monthly revenue" description="Verified revenue trend over the same months.">
              <GlassAreaChart
                data={revenueSeries}
                height={240}
                valueFormatter={(v) => fmtMoney(v, currency)}
                axisFormatter={(v) => compactMoney(v, currency)}
                ariaLabel="Monthly revenue area chart"
                emptyLabel="No monthly revenue data yet."
              />
            </AdminChartCard>
            <AdminChartCard title="Top selling products" description="Gross sales share by product.">
              <GlassHorizontalBars data={topProductsData} ariaLabel="Top selling products by gross sales" emptyLabel="No product sales data yet." />
            </AdminChartCard>
            <AdminChartCard title="Order distribution" description="Payment status of the latest orders returned by the API.">
              <GlassDonutChart data={recentOrderStatusData} centerLabel="Orders" ariaLabel="Order payment status distribution" emptyLabel="No recent orders to summarize yet." />
            </AdminChartCard>
          </div>

          <Card className="min-w-0"><CardHeader><CardTitle>Top selling products</CardTitle></CardHeader><CardContent className="max-w-full overflow-x-auto overscroll-x-contain"><table className="w-full min-w-[680px] text-sm"><thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Units</th><th className="py-2">Gross sales</th></tr></thead><tbody>{(overview.topSellingProducts ?? []).map((p) => <tr key={String(p.productId)} className="border-b align-top last:border-0"><td className="py-2 pr-3 break-words">{p.productName}</td><td className="py-2 pr-3 tabular-nums">{p.unitsSold}</td><td className="py-2 tabular-nums">{fmtMoney(p.grossSales, overview.totals?.currency || "USD")}</td></tr>)}{(overview.topSellingProducts ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={3}>No sales yet.</td></tr>}</tbody></table></CardContent></Card>
        </div>
      )}

      {!loading && tab === "overview" && !overview && !error && <Card><CardContent className="py-8 text-sm text-muted">No overview data available.</CardContent></Card>}
      {!loading && tab === "analytics" && !overview && !error && <Card><CardContent className="py-8 text-sm text-muted">No analytics data available.</CardContent></Card>}

      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.title ?? "Confirm action"}
        description={confirmDialog?.description ?? ""}
        confirmLabel={confirmDialog?.confirmLabel ?? "Confirm"}
        confirmingLabel={confirmDialog?.confirmingLabel ?? "Processing..."}
        confirmVariant={confirmDialog?.confirmVariant ?? "default"}
        confirming={!!(confirmDialog && actionPending === confirmDialog.actionKey)}
        onCancel={() => { if (!actionPending) setConfirmDialog(null); }}
        onConfirm={() => {
          if (!confirmDialog) return;
          const d = confirmDialog;
          void (async () => {
            await act(d.actionKey, d.run, d.successMessage, d.errorMessage);
            setConfirmDialog((curr) => (curr?.actionKey === d.actionKey ? null : curr));
          })();
        }}
      />

      {reasonDialog ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="admin-reason-title">
          <button type="button" className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" aria-label="Close dialog" onClick={() => { if (!actionPending) { setReasonDialog(null); setReasonError(null); } }} />
          <div className="pm-dialog-panel relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <h2 id="admin-reason-title" className="text-lg font-semibold tracking-tight text-foreground">{reasonDialog.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{reasonDialog.description}</p>
            <div className="mt-4 space-y-2">
              <label htmlFor="admin-reason" className="text-sm font-medium text-foreground">Reason</label>
              <textarea ref={reasonTextareaRef} id="admin-reason" className="flex min-h-[100px] w-full min-w-0 rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={reasonText} onChange={(e) => { setReasonText(e.target.value); if (reasonError) setReasonError(null); }} placeholder={reasonDialog.placeholder} disabled={!!actionPending} />
              {reasonError ? <p className="text-xs text-danger">{reasonError}</p> : null}
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => { if (!actionPending) { setReasonDialog(null); setReasonError(null); } }} disabled={!!actionPending}>Cancel</Button>
              <Button variant={reasonDialog.confirmVariant ?? "destructive"} disabled={!!actionPending} onClick={() => {
                const reason = reasonText.trim();
                if (!reason) { setReasonError("Reason is required."); return; }
                const d = reasonDialog;
                void (async () => {
                  await act(d.actionKey, () => d.submit(reason), d.successMessage, d.errorMessage);
                  setReasonDialog((curr) => (curr?.actionKey === d.actionKey ? null : curr));
                  setReasonText("");
                  setReasonError(null);
                })();
              }}>{actionPending === reasonDialog.actionKey ? (reasonDialog.confirmingLabel ?? "Processing...") : reasonDialog.confirmLabel}</Button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction?.kind === "block" ? "Block user?" : "Unblock user?"}
        description={
          confirmAction?.kind === "block"
            ? `"${confirmAction.user.name}" will be blocked and will lose access until an admin unblocks the account.`
            : `"${confirmAction?.user.name ?? "This user"}" will be unblocked and can access their account again.`
        }
        confirmLabel={confirmAction?.kind === "block" ? "Block user" : "Unblock user"}
        confirmingLabel={confirmAction?.kind === "block" ? "Blocking..." : "Unblocking..."}
        confirmVariant={confirmAction?.kind === "block" ? "destructive" : "default"}
        confirming={!!(confirmAction && actionPending === `user-status:${confirmAction.user.id}`)}
        onCancel={() => { if (!actionPending) setConfirmAction(null); }}
        onConfirm={() => { void confirmUserStatusChange(); }}
      />
          </div>
        </DashboardSidebarInset>
      </div>
    </DashboardSidebarProvider>
  );
}







