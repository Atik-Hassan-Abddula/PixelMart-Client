"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { API_BASE_URL } from "@/lib/public-api";

type Tab = "overview" | "users" | "sellers" | "products" | "categories" | "orders" | "payments" | "reviews" | "analytics";

type AdminUser = { id: string; name: string; email: string; role: string; status: string; createdAt?: string | null };
type SellerApp = { id: string; storeName: string; status: string; applicantId?: string; applicant?: { email?: string } | null };
type AdminProduct = { id: string; name: string; status: string; regularPrice?: number; effectivePrice?: number; currency?: string; sellerId?: string; seller?: { name?: string; email?: string } | null };
type Category = { id?: string; _id?: string; name: string; slug: string; isActive: boolean };
type AdminOrder = { id: string; buyerId: string; total: number; currency: string; paymentStatus: string; createdAt?: string | null };
type AdminPayment = { id: string; orderId: string; amount: number; currency: string; status: string; createdAt?: string | null };
type AdminReview = { id: string; productId: string; buyerId: string; rating: number; comment: string | null; visibilityStatus: "VISIBLE" | "HIDDEN"; createdAt?: string | null; reviewer?: { id: string; name: string } | null };

type Overview = {
  totals?: {
    totalUsers?: number; totalSellers?: number; totalBuyers?: number; totalProducts?: number;
    pendingProductApprovals?: number; totalOrders?: number; paidOrders?: number;
    verifiedGrossRevenue?: number; currency?: string;
  };
  charts?: {
    monthlySales?: Array<{ label: string; sales: number }>;
    monthlyRevenue?: Array<{ label: string; revenue: number }>;
  };
  topSellingProducts?: Array<{ productId: string; productName: string; unitsSold: number; grossSales: number }>;
  recentOrders?: Array<{ id: string; paymentStatus: string; total: number; currency: string; createdAt?: string | null }>;
};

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
    throw new Error(msg);
  }
  return ((obj && "data" in obj ? obj.data : json) as T);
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

export function AdminDashboard() {
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuthSession();
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [sellerApps, setSellerApps] = useState<SellerApp[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace("/admin/login?next=/dashboard/admin");
      return;
    }
    if (user?.role !== "ADMIN") {
      router.replace(getDashboardPathForRole(user?.role));
    }
  }, [isPending, isAuthenticated, user?.role, router]);

  async function load(current: Tab) {
    setLoading(true);
    setError(null);
    try {
      if (current === "overview" || current === "analytics") {
        setOverview(await api<Overview>("/api/dashboard/admin"));
      }
      if (current === "users") {
        const d = await api<{ users?: AdminUser[] }>("/api/users?limit=50");
        setUsers(Array.isArray(d?.users) ? d.users : []);
      }
      if (current === "sellers") {
        const d = await api<SellerApp[] | { applications?: SellerApp[] }>("/api/seller-applications");
        setSellerApps(Array.isArray(d) ? d : Array.isArray((d as { applications?: SellerApp[] })?.applications) ? (d as { applications: SellerApp[] }).applications : []);
      }
      if (current === "products") {
        const d = await api<{ products?: AdminProduct[]; items?: AdminProduct[] } | AdminProduct[]>("/api/admin/products?limit=50");
        const list = Array.isArray(d) ? d : Array.isArray((d as { products?: AdminProduct[] }).products) ? (d as { products: AdminProduct[] }).products : Array.isArray((d as { items?: AdminProduct[] }).items) ? (d as { items: AdminProduct[] }).items : [];
        setProducts(list);
      }
      if (current === "categories") {
        const d = await api<Category[] | { categories?: Category[] }>("/api/categories");
        setCategories(Array.isArray(d) ? d : Array.isArray((d as { categories?: Category[] }).categories) ? (d as { categories: Category[] }).categories : []);
      }
      if (current === "orders") {
        const d = await api<{ orders?: AdminOrder[] }>("/api/admin/orders?limit=50");
        setOrders(Array.isArray(d?.orders) ? d.orders : []);
      }
      if (current === "payments") {
        const d = await api<{ payments?: AdminPayment[] }>("/api/admin/payments?limit=50");
        setPayments(Array.isArray(d?.payments) ? d.payments : []);
      }
      if (current === "reviews") {
        const d = await api<{ reviews?: AdminReview[] }>("/api/reviews/admin?limit=50");
        setReviews(Array.isArray(d?.reviews) ? d.reviews : []);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "ADMIN") return;
    const t = setTimeout(() => { void load(tab); }, 0);
    return () => clearTimeout(t);
  }, [tab, isAuthenticated, user?.role]);

  async function act(fn: () => Promise<void>, success: string) {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(success);
      await load(tab);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Action failed.");
    }
  }

  if (isPending) {
    return (
      <div className="container-shell py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-4 h-64 w-full" />
      </div>
    );
  }
  if (!isAuthenticated || user?.role !== "ADMIN") return null;

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "sellers", label: "Sellers" },
    { id: "products", label: "Products" },
    { id: "categories", label: "Categories" },
    { id: "orders", label: "Orders" },
    { id: "payments", label: "Payments" },
    { id: "reviews", label: "Reviews" },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <div className="container-shell py-8 sm:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Manage users, sellers, products, categories, orders, and payments.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load(tab)} disabled={loading}>Refresh</Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button key={t.id} variant={tab === t.id ? "default" : "outline"} size="sm" onClick={() => setTab(t.id)}>{t.label}</Button>
        ))}
      </div>

      {error ? (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {notice ? (
        <Alert className="mb-4">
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

      {!loading && tab === "overview" && overview && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Total users", overview.totals?.totalUsers],
            ["Sellers", overview.totals?.totalSellers],
            ["Buyers", overview.totals?.totalBuyers],
            ["Products", overview.totals?.totalProducts],
            ["Pending approvals", overview.totals?.pendingProductApprovals],
            ["Orders", overview.totals?.totalOrders],
            ["Paid orders", overview.totals?.paidOrders],
            ["Verified gross revenue", fmtMoney(overview.totals?.verifiedGrossRevenue, overview.totals?.currency || "USD")],
          ].map(([label, value]) => (
            <Card key={String(label)}>
              <CardHeader className="pb-2">
                <CardDescription>{label as string}</CardDescription>
                <CardTitle className="text-2xl">{String(value ?? 0)}</CardTitle>
              </CardHeader>
            </Card>
          ))}
          <Card className="sm:col-span-2 xl:col-span-4">
            <CardHeader>
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>Latest platform orders.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted">
                    <th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Total</th><th className="py-2">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview.recentOrders ?? []).map((o) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-mono text-xs">{o.id}</td>
                      <td className="py-2 pr-3">{o.paymentStatus}</td>
                      <td className="py-2 pr-3">{fmtMoney(o.total, o.currency || "USD")}</td>
                      <td className="py-2">{fmtDate(o.createdAt)}</td>
                    </tr>
                  ))}
                  {(overview.recentOrders ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={4}>No orders yet.</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && tab === "users" && (
        <Card>
          <CardHeader>
            <CardTitle>User management</CardTitle>
            <CardDescription>View users and block/unblock accounts. Admin accounts cannot be blocked here.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Role</th><th className="py-2 pr-3">Status</th><th className="py-2">Action</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">{u.name}</td>
                    <td className="py-2 pr-3">{u.email}</td>
                    <td className="py-2 pr-3">{u.role}</td>
                    <td className="py-2 pr-3">{u.status}</td>
                    <td className="py-2">
                      {u.role !== "ADMIN" ? (
                        <Button size="sm" variant="outline" onClick={() => void act(() => api(`/api/users/${u.id}/status`, { method: "PATCH", body: JSON.stringify({ status: u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE" }) }), "User status updated.")}>
                          {u.status === "ACTIVE" ? "Block" : "Unblock"}
                        </Button>
                      ) : <span className="text-xs text-muted">Protected</span>}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No users found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "sellers" && (
        <Card>
          <CardHeader><CardTitle>Seller management</CardTitle><CardDescription>Review seller applications.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Store</th><th className="py-2 pr-3">Applicant</th><th className="py-2 pr-3">Status</th><th className="py-2">Actions</th></tr></thead>
              <tbody>
                {sellerApps.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">{a.storeName}</td>
                    <td className="py-2 pr-3">{a.applicant?.email ?? a.applicantId ?? "-"}</td>
                    <td className="py-2 pr-3">{a.status}</td>
                    <td className="py-2">
                      {a.status === "PENDING" ? (
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" onClick={() => void act(() => api(`/api/seller-applications/${a.id}/approve`, { method: "PATCH" }), "Seller application approved.")}>Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => void act(() => api(`/api/seller-applications/${a.id}/reject`, { method: "PATCH" }), "Seller application rejected.")}>Reject</Button>
                        </div>
                      ) : <span className="text-xs text-muted">No actions</span>}
                    </td>
                  </tr>
                ))}
                {sellerApps.length === 0 && <tr><td className="py-3 text-muted" colSpan={4}>No seller applications found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "products" && (
        <Card>
          <CardHeader><CardTitle>Product approval</CardTitle><CardDescription>Review and moderate products.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Seller</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Price</th><th className="py-2">Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">{p.name}</td>
                    <td className="py-2 pr-3">{p.seller?.email ?? p.seller?.name ?? p.sellerId ?? "-"}</td>
                    <td className="py-2 pr-3">{p.status}</td>
                    <td className="py-2 pr-3">{fmtMoney(p.effectivePrice ?? p.regularPrice, p.currency || "USD")}</td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-2">
                        {p.status === "PENDING" && <Button size="sm" onClick={() => void act(() => api(`/api/admin/products/${p.id}/approve`, { method: "PATCH" }), "Product approved.")}>Approve</Button>}
                        {p.status === "PENDING" && <Button size="sm" variant="outline" onClick={() => void act(() => api(`/api/admin/products/${p.id}/reject`, { method: "PATCH", body: JSON.stringify({ reason: "Does not meet marketplace requirements." }) }), "Product rejected.")}>Reject</Button>}
                        {p.status !== "ARCHIVED" && <Button size="sm" variant="ghost" onClick={() => void act(() => api(`/api/admin/products/${p.id}/archive`, { method: "PATCH" }), "Product archived.")}>Archive</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No products found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "categories" && (
        <Card>
          <CardHeader><CardTitle>Category management</CardTitle><CardDescription>Create and manage categories.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
              <Input placeholder="Category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
              <Input placeholder="slug-example" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} />
              <Button onClick={() => void act(async () => {
                const name = newCatName.trim();
                const slug = newCatSlug.trim();
                if (!name || !slug) throw new Error("Category name and slug are required.");
                await api("/api/categories", { method: "POST", body: JSON.stringify({ name, slug }) });
                setNewCatName("");
                setNewCatSlug("");
              }, "Category created.")}>Create</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Slug</th><th className="py-2 pr-3">Active</th><th className="py-2">Action</th></tr></thead>
                <tbody>
                  {categories.map((c) => {
                    const id = c.id ?? c._id ?? "";
                    return (
                      <tr key={String(id)} className="border-b last:border-0">
                        <td className="py-2 pr-3">{c.name}</td>
                        <td className="py-2 pr-3">{c.slug}</td>
                        <td className="py-2 pr-3">{String(c.isActive)}</td>
                        <td className="py-2">{c.isActive ? <Button size="sm" variant="outline" onClick={() => void act(() => api(`/api/categories/${id}/deactivate`, { method: "PATCH" }), "Category deactivated.")}>Deactivate</Button> : <span className="text-xs text-muted">Inactive</span>}</td>
                      </tr>
                    );
                  })}
                  {categories.length === 0 && <tr><td className="py-3 text-muted" colSpan={4}>No categories found.</td></tr>}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "orders" && (
        <Card>
          <CardHeader><CardTitle>Order management</CardTitle><CardDescription>View platform orders (read-only).</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Buyer</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Total</th><th className="py-2">Created</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b last:border-0">
                    <td className="py-2 pr-3 font-mono text-xs">{o.id}</td>
                    <td className="py-2 pr-3 font-mono text-xs">{o.buyerId}</td>
                    <td className="py-2 pr-3">{o.paymentStatus}</td>
                    <td className="py-2 pr-3">{fmtMoney(o.total, o.currency || "USD")}</td>
                    <td className="py-2">{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No orders found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "payments" && (
        <Card>
          <CardHeader><CardTitle>Payment management</CardTitle><CardDescription>View payment records (read-only). Payment architecture is unchanged.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Payment</th><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Amount</th><th className="py-2">Created</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2 pr-3 font-mono text-xs">{p.id}</td>
                    <td className="py-2 pr-3 font-mono text-xs">{p.orderId}</td>
                    <td className="py-2 pr-3">{p.status}</td>
                    <td className="py-2 pr-3">{fmtMoney(p.amount, p.currency || "USD")}</td>
                    <td className="py-2">{fmtDate(p.createdAt)}</td>
                  </tr>
                ))}
                {payments.length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No payments found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "reviews" && (
        <Card>
          <CardHeader>
            <CardTitle>Review management</CardTitle>
            <CardDescription>Moderate published reviews. Removal requires a reason (audited server-side).</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Reviewer</th><th className="py-2 pr-3">Rating</th><th className="py-2 pr-3">Comment</th><th className="py-2 pr-3">Visibility</th><th className="py-2">Actions</th></tr></thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} className="border-b align-top last:border-0">
                    <td className="py-2 pr-3 font-mono text-xs">{r.productId}</td>
                    <td className="py-2 pr-3">{r.reviewer?.name ?? r.buyerId}</td>
                    <td className="py-2 pr-3">{r.rating}/5</td>
                    <td className="py-2 pr-3 max-w-md">{r.comment || <span className="text-muted">No comment</span>}</td>
                    <td className="py-2 pr-3">{r.visibilityStatus}</td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => void act(async () => {
                          const next = r.visibilityStatus === "VISIBLE" ? "HIDDEN" : "VISIBLE";
                          if (!window.confirm(`${next === "HIDDEN" ? "Hide" : "Show"} this review?`)) throw new Error("Action cancelled.");
                          await api(`/api/reviews/${r.id}/visibility`, { method: "PATCH", body: JSON.stringify({ visibilityStatus: next }) });
                        }, "Review visibility updated.")}>{r.visibilityStatus === "VISIBLE" ? "Hide" : "Show"}</Button>
                        <Button size="sm" variant="destructive" onClick={() => void act(async () => {
                          const reason = window.prompt("Enter moderation reason for removing this review (required):", "");
                          if (reason === null) throw new Error("Action cancelled.");
                          const trimmed = reason.trim();
                          if (!trimmed) throw new Error("Moderation reason is required.");
                          await api(`/api/reviews/admin/${r.id}`, { method: "DELETE", body: JSON.stringify({ reason: trimmed }) });
                        }, "Review removed.")}>Remove</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 && <tr><td className="py-3 text-muted" colSpan={6}>No reviews found.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "analytics" && overview && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Monthly sales (paid)</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {(overview.charts?.monthlySales ?? []).map((r) => (
                  <div key={r.label} className="flex justify-between border-b py-1 last:border-0"><span>{r.label}</span><span className="font-medium">{r.sales}</span></div>
                ))}
                {(overview.charts?.monthlySales ?? []).length === 0 && <p className="text-muted">No sales data yet.</p>}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Monthly revenue (paid)</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {(overview.charts?.monthlyRevenue ?? []).map((r) => (
                  <div key={r.label} className="flex justify-between border-b py-1 last:border-0"><span>{r.label}</span><span className="font-medium">{fmtMoney(r.revenue, overview.totals?.currency || "USD")}</span></div>
                ))}
                {(overview.charts?.monthlyRevenue ?? []).length === 0 && <p className="text-muted">No revenue data yet.</p>}
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Top selling products</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Units</th><th className="py-2">Gross sales</th></tr></thead>
                <tbody>
                  {(overview.topSellingProducts ?? []).map((p) => (
                    <tr key={String(p.productId)} className="border-b last:border-0">
                      <td className="py-2 pr-3">{p.productName}</td>
                      <td className="py-2 pr-3">{p.unitsSold}</td>
                      <td className="py-2">{fmtMoney(p.grossSales, overview.totals?.currency || "USD")}</td>
                    </tr>
                  ))}
                  {(overview.topSellingProducts ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={3}>No sales yet.</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && tab === "overview" && !overview && !error && (
        <Card><CardContent className="py-8 text-sm text-muted">No overview data available.</CardContent></Card>
      )}
    </div>
  );
}

