"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { API_BASE_URL } from "@/lib/public-api";
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  UserCircle,
} from "lucide-react";

type Tab = "overview" | "orders" | "become-seller" | "account";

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
    sellerId: string;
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

export function BuyerDashboard() {
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuthSession();
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<BuyerOverview | null>(null);
  const [orders, setOrders] = useState<OrdersResponse | null>(null);
  const [ordersPage, setOrdersPage] = useState(1);
  const [orderStatus, setOrderStatus] = useState("");

  const [application, setApplication] = useState<SellerApplication | null | undefined>(undefined); // undefined = not loaded
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appErrors, setAppErrors] = useState<{ storeName?: string; storeDescription?: string }>({});

  const isActiveBuyer = isAuthenticated && user?.role === "BUYER" && user?.status === "ACTIVE";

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
        setOrders(await api<OrdersResponse>(`/api/buyer/orders?${params.toString()}`));
      }
      if (current === "become-seller" || current === "account") {
        setApplication(await getMySellerApplication());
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
    setTab(next);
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

  const navItems: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "My Orders", icon: ShoppingBag },
    { id: "become-seller", label: "Become a Seller", icon: Store },
    { id: "account", label: "Account", icon: UserCircle },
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
    <div className="container-shell py-8 sm:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Buyer</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">My Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Track your purchases, orders, and seller application in one place.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium text-foreground">{user.name}</p>
            <p className="text-muted-2">{user.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load(tab)} disabled={loading || appSubmitting}>
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardContent className="p-3">
              <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Buyer dashboard sections">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTab(item.id)}
                      className={[
                        "flex min-w-max items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors lg:w-full",
                        active ? "bg-brand text-white" : "text-muted hover:bg-surface-muted hover:text-foreground",
                      ].join(" ")}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </CardContent>
          </Card>
          <p className="mt-3 px-1 text-xs text-muted-2">
            Signed in as <span className="font-medium text-muted">{user.name}</span> (Buyer).
          </p>
        </aside>

        <main className="min-w-0 space-y-4">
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
                {[
                  ["Total purchases", overview?.totals?.totalPurchases ?? 0],
                  ["Paid orders", overview?.totals?.totalPaidOrders ?? 0],
                  ["Total spent", fmtMoney(overview?.totals?.totalAmountSpent, currency)],
                  ["Downloadable products", overview?.totals?.downloadablePurchasedProducts ?? 0],
                  ["Reviews submitted", overview?.totals?.totalReviewsSubmitted ?? 0],
                ].map(([label, value]) => (
                  <Card key={String(label)}>
                    <CardHeader className="pb-2">
                      <CardDescription>{label as string}</CardDescription>
                      <CardTitle className="text-2xl">{String(value)}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Seller application</CardDescription>
                    <CardTitle className="text-lg">
                      {application === undefined ? "Loading..." : application ? <Badge tone={statusTone(application.status)}>{application.status}</Badge> : <Badge tone="neutral">NOT APPLIED</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" onClick={() => goTab("become-seller")}>
                      {application?.status === "PENDING" ? "View status" : application?.status === "APPROVED" ? "View details" : application?.status === "REJECTED" ? "Review & reapply" : "Apply to sell"}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                  <div>
                    <CardTitle>Recent purchases</CardTitle>
                    <CardDescription>Your latest orders.</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => goTab("orders")}>View all orders</Button>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-sm">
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
            <Card>
              <CardHeader>
                <CardTitle>My orders</CardTitle>
                <CardDescription>Your order history and payment status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <select className="flex h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm" value={orderStatus} onChange={(e) => { setOrderStatus(e.target.value); setOrdersPage(1); }}>
                    <option value="">All statuses</option>
                    {["PENDING_PAYMENT","PAID","FAILED","CANCELLED","REFUNDED"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <Button variant="outline" onClick={() => { setOrdersPage(1); void load("orders", { ordersPage: 1 }); }}>Apply filter</Button>
                  <Button variant="ghost" onClick={() => { setOrderStatus(""); setOrdersPage(1); void load("orders", { ordersPage: 1, orderStatus: "" }); }}>Clear</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Items</th><th className="py-2 pr-3">Total</th><th className="py-2">Date</th></tr></thead>
                    <tbody>
                      {(orders?.orders ?? []).map((o) => (
                        <tr key={o.id} className="border-b align-top last:border-0">
                          <td className="py-2 pr-3 font-mono text-xs">{o.id}</td>
                          <td className="py-2 pr-3"><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge></td>
                          <td className="py-2 pr-3">
                            <ul className="space-y-1">
                              {o.items.map((it, idx) => (
                                <li key={`${o.id}-${it.productId}-${idx}`} className="text-xs">
                                  <span className="font-medium text-foreground">{it.productNameSnapshot}</span>
                                  <span className="text-muted-2"> × {it.quantity} ({fmtMoney(it.lineTotal, o.currency)})</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="py-2 pr-3">{fmtMoney(o.total, o.currency)}</td>
                          <td className="py-2">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                        </tr>
                      ))}
                      {(orders?.orders ?? []).length === 0 && <tr><td className="py-4 text-muted" colSpan={5}>No orders found.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <p className="text-muted">Total: {orders?.total ?? 0} · Page {orders?.currentPage ?? 1} of {Math.max(1, orders?.totalPages ?? 1)}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) <= 1} onClick={() => { const p = Math.max(1, (orders?.currentPage ?? 1) - 1); setOrdersPage(p); void load("orders", { ordersPage: p }); }}>Previous</Button>
                    <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) >= (orders?.totalPages ?? 1)} onClick={() => { const p = (orders?.currentPage ?? 1) + 1; setOrdersPage(p); void load("orders", { ordersPage: p }); }}>Next</Button>
                  </div>
                </div>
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
                    <div className="rounded-md border border-border bg-surface-muted/40 p-4 text-sm">
                      <p className="font-medium text-foreground">Current application</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div><span className="text-muted">Store name:</span> <span className="text-foreground">{application.storeName}</span></div>
                        <div><span className="text-muted">Status:</span> <Badge tone={statusTone(application.status)}>{application.status}</Badge></div>
                        <div className="sm:col-span-2"><span className="text-muted">Store description:</span> <p className="mt-1 whitespace-pre-wrap text-foreground">{application.storeDescription}</p></div>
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
                          className="flex min-h-[140px] w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-foreground"
                          value={storeDescription}
                          onChange={(e) => { setStoreDescription(e.target.value); if (appErrors.storeDescription) setAppErrors((p) => ({ ...p, storeDescription: undefined })); }}
                          maxLength={1000}
                          placeholder="Describe what you plan to sell and your store focus."
                          aria-invalid={!!appErrors.storeDescription}
                          disabled={appSubmitting}
                          required
                        />
                        <div className="flex items-center justify-between text-xs text-muted-2">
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
                  <CardTitle>Account</CardTitle>
                  <CardDescription>Your account information (read-only).</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                  <div><p className="text-muted">Name</p><p className="font-medium text-foreground">{user.name}</p></div>
                  <div><p className="text-muted">Email</p><p className="font-medium text-foreground">{user.email}</p></div>
                  <div><p className="text-muted">Role</p><p className="font-medium text-foreground">{user.role}</p></div>
                  <div><p className="text-muted">Status</p><p className="font-medium text-foreground">{user.status}</p></div>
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
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-muted">You have not applied to become a seller yet.</p>
                      <Button size="sm" onClick={() => goTab("become-seller")}>Apply now</Button>
                    </div>
                  ) : null}
                  {application ? (
                    <div className="flex items-center justify-between gap-3">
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
        </main>
      </div>
    </div>
  );
}
