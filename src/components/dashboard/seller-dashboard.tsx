"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";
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
  BarChart3,
  DollarSign,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  Store,
} from "lucide-react";

type Tab =
  | "overview"
  | "products"
  | "add-product"
  | "orders"
  | "earnings"
  | "analytics"
  | "reviews"
  | "profile"
  | "settings";

type SellerCategory = { id: string; name: string; slug: string; isActive: boolean };

type SellerProduct = {
  id: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailFileId: string;
  previewImageFileIds: string[];
  digitalFileId: string;
  regularPrice: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  sellerId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "ARCHIVED";
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type SellerOverview = {
  totals?: {
    totalProducts?: number;
    approvedProducts?: number;
    pendingProducts?: number;
    rejectedProducts?: number;
    archivedProducts?: number;
    totalSoldUnits?: number;
    grossSales?: number;
    platformCommission?: number;
    estimatedSellerEarnings?: number;
    averageProductRating?: number | null;
    reviewCount?: number;
    currency?: string;
    commissionRate?: number;
    sellerEarningRate?: number;
  };
  charts?: {
    monthlySales?: Array<{
      label: string;
      unitsSold: number;
      grossSales: number;
      platformCommission: number;
      estimatedSellerEarnings: number;
    }>;
  };
  bestSellingProducts?: Array<{
    productId: string;
    productName: string;
    unitsSold: number;
    grossSales: number;
  }>;
  recentOrders?: Array<{
    orderId: string;
    paymentStatus: string;
    paidAt?: string | null;
    createdAt?: string | null;
    grossSales: number;
    unitsSold: number;
  }>;
};

type SellerOrder = {
  id: string;
  buyerId: string;
  currency: string;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  sellerGrossTotal: number;
  sellerUnits: number;
  itemCount: number;
  items: Array<{
    productId: string;
    productNameSnapshot: string;
    unitPrice: number;
    discountPrice: number | null;
    effectivePrice: number;
    quantity: number;
    lineTotal: number;
  }>;
};

type OrdersResponse = {
  orders: SellerOrder[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

type EarningsResponse = {
  currency: string;
  commissionRate: number;
  sellerEarningRate: number;
  realized: { description: string; grossSales: number; platformCommission: number; netEarnings: number; orderCount: number; unitsSold: number };
  refunded: { description: string; grossSales: number; platformCommission: number; netEarnings: number; orderCount: number; unitsSold: number };
  pendingPayment: { description: string; grossSales: number; platformCommission: number; netEarnings: number; orderCount: number; unitsSold: number };
  payoutStatus: { hasPayoutRecord: boolean; message: string };
};

type AnalyticsResponse = {
  currency: string;
  filters: { from: string | null; to: string | null; months: number };
  totals: { grossSales: number; platformCommission: number; netEarnings: number; unitsSold: number; paidOrderCount: number };
  orderStatusBreakdown: Record<string, number>;
  salesTrend: Array<{ label: string; unitsSold: number; grossSales: number; platformCommission: number; netEarnings: number; orderCount: number }>;
  topProducts: Array<{ productId: string; productName: string; unitsSold: number; grossSales: number; platformCommission: number; netEarnings: number }>;
};

type SellerApplication = {
  id: string;
  storeName: string;
  storeDescription: string;
  status: string;
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type UploadResult = {
  storageId: string;
  kind: "thumbnail" | "preview" | "digitalFile";
  mimeType: string;
  size: number;
  originalFilename: string;
};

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
    const err = new Error(msg) as Error & { status?: number; errors?: unknown };
    err.status = res.status;
    err.errors = obj?.errors;
    throw err;
  }
  return (obj && "data" in obj ? (obj.data as T) : (json as T));
}

async function uploadRawFile(
  path: string,
  file: File,
): Promise<UploadResult> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/octet-stream",
      "x-original-filename": file.name,
      "x-mime-type": file.type || "application/octet-stream",
    },
    body: file, // raw bytes (File is a Blob), not multipart
    cache: "no-store",
  });
  const json: unknown = await res.json().catch(() => null);
  const obj = json && typeof json === "object" ? (json as Record<string, unknown>) : null;
  if (!res.ok) {
    const msg = (obj && typeof obj.message === "string" && obj.message) || `Upload failed (${res.status})`;
    throw new Error(msg);
  }
  return (obj && "data" in obj ? (obj.data as UploadResult) : (json as UploadResult));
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
function fmtBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

function parseTags(value: string): string[] {
  const tags = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  // keep order, dedupe case-insensitively
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

type ProductFormState = {
  name: string;
  categoryId: string;
  shortDescription: string;
  fullDescription: string;
  regularPrice: string;
  discountPrice: string;
  tags: string;
  // storage refs / authoritative metadata from upload responses (or existing product)
  thumbnailFileId: string;
  thumbnailName: string;
  previewImageFileIds: string[];
  previewNames: string[];
  digitalFileId: string;
  digitalName: string;
  fileType: string;
  fileSize: number;
};

function emptyForm(): ProductFormState {
  return {
    name: "",
    categoryId: "",
    shortDescription: "",
    fullDescription: "",
    regularPrice: "",
    discountPrice: "",
    tags: "",
    thumbnailFileId: "",
    thumbnailName: "",
    previewImageFileIds: [],
    previewNames: [],
    digitalFileId: "",
    digitalName: "",
    fileType: "",
    fileSize: 0,
  };
}

function formFromProduct(p: SellerProduct): ProductFormState {
  return {
    name: p.name,
    categoryId: p.categoryId,
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    regularPrice: String(p.regularPrice),
    discountPrice: p.discountPrice == null ? "" : String(p.discountPrice),
    tags: p.tags.join(", "),
    thumbnailFileId: p.thumbnailFileId,
    thumbnailName: "Existing thumbnail (stored)",
    previewImageFileIds: [...p.previewImageFileIds],
    previewNames: p.previewImageFileIds.map((_, i) => `Existing preview ${i + 1}`),
    digitalFileId: p.digitalFileId,
    digitalName: "Existing digital file (stored)",
    fileType: p.fileType,
    fileSize: p.fileSize,
  };
}

export function SellerDashboard() {
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuthSession();
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<SellerOverview | null>(null);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [orders, setOrders] = useState<OrdersResponse | null>(null);
  type SellerReview = { id: string; productId: string; buyerId: string; rating: number; comment: string | null; visibilityStatus: string; createdAt: string | null; reviewer?: { id: string; name: string } | null };
  const [sellerReviews, setSellerReviews] = useState<SellerReview[]>([]);
  const [sellerReviewsTotal, setSellerReviewsTotal] = useState(0);
  const [sellerReviewsPage, setSellerReviewsPage] = useState(1);
  const [sellerReviewsRating, setSellerReviewsRating] = useState("");
  const [earnings, setEarnings] = useState<EarningsResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [profile, setProfile] = useState<SellerApplication | null>(null);
  const [profileMissing, setProfileMissing] = useState(false);

  // orders filters
  const [orderStatus, setOrderStatus] = useState<string>("");
  const [orderFrom, setOrderFrom] = useState("");
  const [orderTo, setOrderTo] = useState("");
  const [orderPage, setOrderPage] = useState(1);

  // analytics filters
  const [analyticsFrom, setAnalyticsFrom] = useState("");
  const [analyticsTo, setAnalyticsTo] = useState("");
  const [analyticsMonths, setAnalyticsMonths] = useState("12");

  // product form
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [uploading, setUploading] = useState<null | "thumbnail" | "preview" | "digital">(null);
  const [detailProduct, setDetailProduct] = useState<SellerProduct | null>(null);

  const isActiveSeller = isAuthenticated && user?.role === "SELLER" && user?.status === "ACTIVE";

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace("/login?next=/dashboard/seller");
      return;
    }
    // BUYER/ADMIN (or unknown role) must not access seller dashboard.
    if (user?.role !== "SELLER") {
      router.replace(getDashboardPathForRole(user?.role));
      return;
    }
    // Authenticated SELLER but not ACTIVE - deny access (backend also enforces on APIs).
    // We keep them on page with an explicit message rather than redirect loop.
  }, [isPending, isAuthenticated, user?.role, user?.status, router]);

  const load = useCallback(async (current: Tab, opts?: {
    ordersPage?: number;
    orderStatus?: string;
    orderFrom?: string;
    orderTo?: string;
    analyticsFrom?: string;
    analyticsTo?: string;
    analyticsMonths?: string;
    reviewPage?: number;
    reviewRating?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      if (current === "overview") {
        setOverview(await api<SellerOverview>("/api/dashboard/seller"));
      }
      if (current === "products" || current === "add-product") {
        const [p, c] = await Promise.all([
          api<SellerProduct[] | { products?: SellerProduct[] }>("/api/seller/products"),
          api<SellerCategory[] | { categories?: SellerCategory[] }>("/api/seller/categories"),
        ]);
        setProducts(Array.isArray(p) ? p : Array.isArray((p as { products?: SellerProduct[] }).products) ? (p as { products: SellerProduct[] }).products : []);
        setCategories(Array.isArray(c) ? c : Array.isArray((c as { categories?: SellerCategory[] }).categories) ? (c as { categories: SellerCategory[] }).categories : []);
      }
      if (current === "orders") {
        const params = new URLSearchParams();
        const page = opts?.ordersPage ?? orderPage;
        const status = opts?.orderStatus ?? orderStatus;
        const from = opts?.orderFrom ?? orderFrom;
        const to = opts?.orderTo ?? orderTo;
        params.set("page", String(page));
        params.set("limit", "10");
        if (status) params.set("paymentStatus", status);
        if (from) params.set("from", new Date(from).toISOString());
        if (to) params.set("to", new Date(`${to}T23:59:59.999`).toISOString());
        setOrders(await api<OrdersResponse>(`/api/seller/orders?${params.toString()}`));
      }
      if (current === "earnings") {
        setEarnings(await api<EarningsResponse>("/api/seller/earnings"));
      }
      if (current === "analytics") {
        const params = new URLSearchParams();
        const months = opts?.analyticsMonths ?? analyticsMonths;
        const from = opts?.analyticsFrom ?? analyticsFrom;
        const to = opts?.analyticsTo ?? analyticsTo;
        if (months) params.set("months", months);
        if (from) params.set("from", new Date(from).toISOString());
        if (to) params.set("to", new Date(`${to}T23:59:59.999`).toISOString());
        setAnalytics(await api<AnalyticsResponse>(`/api/seller/analytics?${params.toString()}`));
      }
      if (current === "reviews") {
        const page = opts?.reviewPage ?? sellerReviewsPage;
        const rating = opts?.reviewRating ?? sellerReviewsRating;
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", "10");
        if (rating) params.set("rating", rating);
        const res = await api<{ reviews?: SellerReview[]; total?: number; currentPage?: number }>("/api/reviews/seller?" + params.toString());
        setSellerReviews(Array.isArray(res?.reviews) ? res.reviews : []);
        setSellerReviewsTotal(typeof res?.total === "number" ? res.total : 0);
        setSellerReviewsPage(typeof res?.currentPage === "number" ? res.currentPage : page);
      }
      if (current === "profile" || current === "settings") {
        try {
          setProfileMissing(false);
          setProfile(await api<SellerApplication>("/api/seller-applications/me"));
        } catch (e: unknown) {
          const err = e as Error & { status?: number };
          if (err.status === 404) {
            setProfile(null);
            setProfileMissing(true);
          } else {
            throw e;
          }
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [orderPage, orderStatus, orderFrom, orderTo, analyticsFrom, analyticsTo, analyticsMonths, sellerReviewsPage, sellerReviewsRating]);

  useEffect(() => {
    if (!isActiveSeller) return;
    const t = setTimeout(() => {
      void load(tab);
    }, 0);
    return () => clearTimeout(t);
  }, [tab, isActiveSeller, load]);

  function goTab(next: Tab) {
    setNotice(null);
    setError(null);
    setTab(next);
    if (next !== "add-product") {
      // keep editing state if user navigates away? reset for clarity
    }
  }

  async function act(fn: () => Promise<void>, success: string) {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(success);
      toast.success(success);
      await load(tab);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Action failed.";
      setError(msg);
      toast.error(msg);
    }
  }

  function startEdit(p: SellerProduct) {
    setEditingProductId(p.id);
    setForm(formFromProduct(p));
    setDetailProduct(null);
    setNotice(null);
    setError(null);
    setTab("add-product");
  }

  function resetForm() {
    setEditingProductId(null);
    setForm(emptyForm());
  }

  async function handleUpload(kind: "thumbnail" | "preview" | "digital", fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setNotice(null);

    const files = Array.from(fileList);
    if (kind === "preview") {
      const remaining = 10 - form.previewImageFileIds.length;
      if (remaining <= 0) {
        setError("You can upload at most 10 preview images.");
        return;
      }
      if (files.length > remaining) {
        setError(`You can add ${remaining} more preview image(s) (max 10).`);
        return;
      }
    }

    setUploading(kind);
    try {
      if (kind === "thumbnail") {
        const file = files[0];
        const uploaded = await uploadRawFile("/api/seller/uploads/thumbnail", file);
        setForm((f) => ({ ...f, thumbnailFileId: uploaded.storageId, thumbnailName: uploaded.originalFilename }));
        toast.success("Thumbnail uploaded.");
      } else if (kind === "digital") {
        const file = files[0];
        const uploaded = await uploadRawFile("/api/seller/uploads/digital", file);
        setForm((f) => ({
          ...f,
          digitalFileId: uploaded.storageId,
          digitalName: uploaded.originalFilename,
          fileType: uploaded.mimeType, // authoritative from storage validation
          fileSize: uploaded.size,
        }));
        toast.success("Digital file uploaded.");
      } else {
        // previews: upload sequentially to avoid overwhelming buffered server
        const uploadedResults: UploadResult[] = [];
        for (const file of files) {
          uploadedResults.push(await uploadRawFile("/api/seller/uploads/preview", file));
        }
        setForm((f) => ({
          ...f,
          previewImageFileIds: [...f.previewImageFileIds, ...uploadedResults.map((u) => u.storageId)],
          previewNames: [...f.previewNames, ...uploadedResults.map((u) => u.originalFilename)],
        }));
        toast.success(`${uploadedResults.length} preview image(s) uploaded.`);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Upload failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(null);
    }
  }

  function removePreview(index: number) {
    setForm((f) => ({
      ...f,
      previewImageFileIds: f.previewImageFileIds.filter((_, i) => i !== index),
      previewNames: f.previewNames.filter((_, i) => i !== index),
    }));
  }

  function validateForm(): string | null {
    if (!form.name.trim()) return "Product name is required.";
    if (form.name.trim().length < 3) return "Product name must be at least 3 characters.";
    if (!form.categoryId) return "Category is required.";
    if (!form.shortDescription.trim()) return "Short description is required.";
    if (!form.fullDescription.trim()) return "Full description is required.";
    if (!form.thumbnailFileId) return "Thumbnail upload is required.";
    if (!form.digitalFileId) return "Digital product file upload is required.";
    const regular = Number(form.regularPrice);
    if (!Number.isFinite(regular) || regular <= 0) return "Regular price must be greater than 0.";
    if (form.discountPrice.trim() !== "") {
      const discount = Number(form.discountPrice);
      if (!Number.isFinite(discount) || discount <= 0) return "Discount price must be greater than 0 when provided.";
      if (discount >= regular) return "Discount price must be lower than regular price.";
    }
    if (!form.fileType || !form.fileSize) return "Digital file metadata is missing. Please upload the digital file.";
    if (form.previewImageFileIds.length > 10) return "At most 10 preview images are allowed.";
    return null;
  }

  async function submitProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }
    if (uploading) {
      setError("Please wait for the current upload to finish.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnailFileId: form.thumbnailFileId,
      previewImageFileIds: form.previewImageFileIds,
      digitalFileId: form.digitalFileId,
      regularPrice: Number(form.regularPrice),
      ...(form.discountPrice.trim() !== "" ? { discountPrice: Number(form.discountPrice) } : {}),
      tags: parseTags(form.tags),
      fileType: form.fileType,
      fileSize: form.fileSize,
    };

    setFormSubmitting(true);
    try {
      if (editingProductId) {
        await api(`/api/seller/products/${editingProductId}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast.success("Product updated and submitted for review.");
        setNotice("Product updated and submitted for review.");
      } else {
        await api("/api/seller/products", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Product created and submitted for review.");
        setNotice("Product created and submitted for review.");
      }
      resetForm();
      setTab("products");
      await load("products");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save product.";
      setError(msg);
      toast.error(msg);
    } finally {
      setFormSubmitting(false);
    }
  }

  async function confirmArchive(p: SellerProduct) {
    if (!window.confirm(`Archive "${p.name}"? Archived products are removed from the active catalog.`)) return;
    await act(() => api(`/api/seller/products/${p.id}/archive`, { method: "PATCH" }), "Product archived.");
  }

  async function confirmDelete(p: SellerProduct) {
    if (!window.confirm(`Delete "${p.name}" permanently? This cannot be undone. The server will only remove storage files that are not referenced elsewhere.`)) return;
    await act(() => api(`/api/seller/products/${p.id}`, { method: "DELETE" }), "Product deleted.");
  }

  async function viewProduct(id: string) {
    setError(null);
    try {
      const p = await api<SellerProduct>(`/api/seller/products/${id}`);
      setDetailProduct(p);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load product.";
      setError(msg);
      toast.error(msg);
    }
  }

  const navItems: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "My Products", icon: Package },
    { id: "add-product", label: editingProductId ? "Edit Product" : "Add Product", icon: PlusCircle },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "earnings", label: "Earnings", icon: DollarSign },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "profile", label: "Store Profile", icon: Store },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const activeCategoryName = useCallback((id: string) => categories.find((c) => c.id === id)?.name ?? id, [categories]);

  const maxTrend = useMemo(() => {
    const vals = (analytics?.salesTrend ?? overview?.charts?.monthlySales ?? []).map((r) => Number((r as { grossSales?: number }).grossSales ?? 0));
    return Math.max(1, ...vals);
  }, [analytics, overview]);

  if (isPending) {
    return (
      <div className="container-shell py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-4 h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "SELLER") return null;

  if (user.status !== "ACTIVE") {
    return (
      <div className="container-shell py-10">
        <Alert variant="destructive">
          <AlertTitle>Account not active</AlertTitle>
          <AlertDescription>
            Your seller account is not active. Seller dashboard access requires an active seller account.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const currency = overview?.totals?.currency || earnings?.currency || analytics?.currency || "USD";

  return (
    <div className="container-shell py-8 sm:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Seller</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Seller Dashboard</h1>
          <p className="mt-2 text-sm text-muted">
            Manage your products, orders, earnings, and store profile.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium text-foreground">{user.name}</p>
            <p className="text-muted-2">{user.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load(tab)} disabled={loading || uploading !== null || formSubmitting}>
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardContent className="p-3">
              <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Seller dashboard sections">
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
            Signed in as <span className="font-medium text-muted">{user.name}</span> (Seller).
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

          {!loading && tab === "overview" && overview && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Total products", overview.totals?.totalProducts ?? 0],
                  ["Approved", overview.totals?.approvedProducts ?? 0],
                  ["Pending review", overview.totals?.pendingProducts ?? 0],
                  ["Units sold", overview.totals?.totalSoldUnits ?? 0],
                  ["Gross sales", fmtMoney(overview.totals?.grossSales, currency)],
                  ["Platform commission", fmtMoney(overview.totals?.platformCommission, currency)],
                  ["Estimated earnings", fmtMoney(overview.totals?.estimatedSellerEarnings, currency)],
                  ["Avg. rating", overview.totals?.averageProductRating == null ? "No reviews" : `${overview.totals.averageProductRating} (${overview.totals.reviewCount ?? 0})`],
                ].map(([label, value]) => (
                  <Card key={String(label)}>
                    <CardHeader className="pb-2">
                      <CardDescription>{label as string}</CardDescription>
                      <CardTitle className="text-2xl">{String(value)}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly sales (paid)</CardTitle>
                    <CardDescription>Realized sales trend from paid orders.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(overview.charts?.monthlySales ?? []).length === 0 ? (
                      <p className="text-sm text-muted">No sales data yet.</p>
                    ) : (
                      (overview.charts?.monthlySales ?? []).map((r) => {
                        const max = Math.max(1, ...(overview.charts?.monthlySales ?? []).map((x) => x.grossSales));
                        const pct = Math.max(4, Math.round((r.grossSales / max) * 100));
                        return (
                          <div key={r.label} className="space-y-1">
                            <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="text-muted">{r.label}</span>
                              <span className="font-medium text-foreground">{fmtMoney(r.grossSales, currency)}</span>
                            </div>
                            <div className="h-2 rounded-full bg-surface-muted">
                              <div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} />
                            </div>
                            <p className="text-xs text-muted-2">{r.unitsSold} units Â· net {fmtMoney(r.estimatedSellerEarnings, currency)}</p>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Best-selling products</CardTitle>
                    <CardDescription>Top products by realized gross sales.</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Units</th><th className="py-2">Gross sales</th></tr></thead>
                      <tbody>
                        {(overview.bestSellingProducts ?? []).map((p) => (
                          <tr key={String(p.productId)} className="border-b last:border-0">
                            <td className="py-2 pr-3">{p.productName}</td>
                            <td className="py-2 pr-3">{p.unitsSold}</td>
                            <td className="py-2">{fmtMoney(p.grossSales, currency)}</td>
                          </tr>
                        ))}
                        {(overview.bestSellingProducts ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={3}>No sales yet.</td></tr>}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent paid orders</CardTitle>
                  <CardDescription>Orders containing your products (seller totals only).</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Units</th><th className="py-2 pr-3">Gross</th><th className="py-2">Paid at</th></tr></thead>
                    <tbody>
                      {(overview.recentOrders ?? []).map((o) => (
                        <tr key={o.orderId} className="border-b last:border-0">
                          <td className="py-2 pr-3 font-mono text-xs">{o.orderId}</td>
                          <td className="py-2 pr-3"><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge></td>
                          <td className="py-2 pr-3">{o.unitsSold}</td>
                          <td className="py-2 pr-3">{fmtMoney(o.grossSales, currency)}</td>
                          <td className="py-2">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                        </tr>
                      ))}
                      {(overview.recentOrders ?? []).length === 0 && <tr><td className="py-3 text-muted" colSpan={5}>No paid orders yet.</td></tr>}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          )}

          {!loading && tab === "products" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                  <div>
                    <CardTitle>My products</CardTitle>
                    <CardDescription>Create, review, edit, archive, or delete your products. Edits are resubmitted for admin review.</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => { resetForm(); goTab("add-product"); }}>Add product</Button>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Price</th><th className="py-2 pr-3">Updated</th><th className="py-2">Actions</th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id} className="border-b align-top last:border-0">
                          <td className="py-2 pr-3">
                            <div className="font-medium text-foreground">{p.name}</div>
                            <div className="text-xs text-muted-2">{p.fileType} Â· {fmtBytes(p.fileSize)}</div>
                            {p.status === "REJECTED" && p.rejectionReason ? (
                              <p className="mt-1 text-xs text-danger">Reason: {p.rejectionReason}</p>
                            ) : null}
                          </td>
                          <td className="py-2 pr-3"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                          <td className="py-2 pr-3">{fmtMoney(p.discountPrice ?? p.regularPrice, currency)}{p.discountPrice != null ? <span className="ml-1 text-xs text-muted-2 line-through">{fmtMoney(p.regularPrice, currency)}</span> : null}</td>
                          <td className="py-2 pr-3">{fmtDate(p.updatedAt ?? p.createdAt)}</td>
                          <td className="py-2">
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" variant="outline" onClick={() => void viewProduct(p.id)}>View</Button>
                              <Button size="sm" variant="outline" onClick={() => startEdit(p)}>Edit</Button>
                              {p.status !== "ARCHIVED" ? <Button size="sm" variant="ghost" onClick={() => void confirmArchive(p)}>Archive</Button> : null}
                              <Button size="sm" variant="ghost" className="text-danger hover:text-danger" onClick={() => void confirmDelete(p)}>Delete</Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {products.length === 0 && <tr><td className="py-4 text-muted" colSpan={5}>No products yet. Create your first product.</td></tr>}
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              {detailProduct ? (
                <Card>
                  <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                    <div>
                      <CardTitle>Product details</CardTitle>
                      <CardDescription>{detailProduct.name}</CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setDetailProduct(null)}>Close</Button>
                  </CardHeader>
                  <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                    <div><span className="text-muted">Status:</span> <Badge tone={statusTone(detailProduct.status)}>{detailProduct.status}</Badge></div>
                    <div><span className="text-muted">Category:</span> <span className="text-foreground">{activeCategoryName(detailProduct.categoryId)}</span></div>
                    <div><span className="text-muted">Regular price:</span> {fmtMoney(detailProduct.regularPrice, currency)}</div>
                    <div><span className="text-muted">Discount price:</span> {detailProduct.discountPrice == null ? "-" : fmtMoney(detailProduct.discountPrice, currency)}</div>
                    <div className="sm:col-span-2"><span className="text-muted">Short description:</span> <p className="mt-1 text-foreground">{detailProduct.shortDescription}</p></div>
                    <div className="sm:col-span-2"><span className="text-muted">Full description:</span> <p className="mt-1 whitespace-pre-wrap text-foreground">{detailProduct.fullDescription}</p></div>
                    <div><span className="text-muted">Tags:</span> {detailProduct.tags.length ? detailProduct.tags.join(", ") : "-"}</div>
                    <div><span className="text-muted">File:</span> {detailProduct.fileType} ({fmtBytes(detailProduct.fileSize)})</div>
                    <div><span className="text-muted">Preview images:</span> {detailProduct.previewImageFileIds.length}</div>
                    <div><span className="text-muted">Created:</span> {fmtDate(detailProduct.createdAt)}</div>
                    {detailProduct.rejectionReason ? <div className="sm:col-span-2 rounded-md border border-red-200 bg-red-50 p-3 text-danger"><span className="font-medium">Rejection reason:</span> {detailProduct.rejectionReason}</div> : null}
                  </CardContent>
                </Card>
              ) : null}
            </div>
          )}
          {!loading && tab === "add-product" && (
            <Card>
              <CardHeader>
                <CardTitle>{editingProductId ? "Edit product" : "Add product"}</CardTitle>
                <CardDescription>
                  {editingProductId
                    ? "Update your product. Saving changes will resubmit it for admin review (status becomes PENDING)."
                    : "Upload files first, then submit. New products are submitted as PENDING for admin review."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={submitProduct}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="p-name">Product name *</Label>
                      <Input id="p-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={120} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="p-category">Category *</Label>
                      <select id="p-category" className="flex h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-foreground" value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} required>
                        <option value="">Select an active category</option>
                        {categories.filter((c) => c.isActive || c.id === form.categoryId).map((c) => (
                          <option key={c.id} value={c.id}>{c.name}{!c.isActive ? " (inactive)" : ""}</option>
                        ))}
                      </select>
                      {categories.length === 0 ? <p className="text-xs text-muted-2">No active categories available. An admin must create categories.</p> : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="p-tags">Tags (comma-separated)</Label>
                      <Input id="p-tags" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} placeholder="ui, template, react" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="p-price">Regular price (USD) *</Label>
                      <Input id="p-price" type="number" min="0.01" step="0.01" value={form.regularPrice} onChange={(e) => setForm((f) => ({ ...f, regularPrice: e.target.value }))} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="p-discount">Discount price (USD, optional)</Label>
                      <Input id="p-discount" type="number" min="0.01" step="0.01" value={form.discountPrice} onChange={(e) => setForm((f) => ({ ...f, discountPrice: e.target.value }))} />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="p-short">Short description *</Label>
                      <textarea id="p-short" className="flex min-h-[84px] w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-foreground" value={form.shortDescription} onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))} maxLength={300} required />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="p-full">Full description *</Label>
                      <textarea id="p-full" className="flex min-h-[140px] w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-foreground" value={form.fullDescription} onChange={(e) => setForm((f) => ({ ...f, fullDescription: e.target.value }))} maxLength={5000} required />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-md border border-border p-4">
                      <Label htmlFor="p-thumb">Thumbnail image * (JPEG/PNG/WebP, max 5MB)</Label>
                      <Input id="p-thumb" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={uploading !== null} onChange={(e) => { void handleUpload("thumbnail", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="text-xs text-muted-2">{uploading === "thumbnail" ? "Uploading thumbnail..." : form.thumbnailName ? `Selected: ${form.thumbnailName}` : "No thumbnail uploaded."}</p>
                    </div>
                    <div className="space-y-2 rounded-md border border-border p-4">
                      <Label htmlFor="p-digital">Digital product file * (PDF/ZIP/EPUB/PSD, max 500MB)</Label>
                      <Input id="p-digital" type="file" accept=".pdf,.zip,.epub,.psd,application/pdf,application/zip,application/x-zip-compressed,application/epub+zip,image/vnd.adobe.photoshop,application/x-photoshop" disabled={uploading !== null} onChange={(e) => { void handleUpload("digital", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="text-xs text-muted-2">{uploading === "digital" ? "Uploading digital file..." : form.digitalName ? `Selected: ${form.digitalName} (${form.fileType || "unknown"}, ${fmtBytes(form.fileSize)})` : "No digital file uploaded."}</p>
                      <p className="text-xs text-muted-2">The server validates file type/signature and uses stored metadata for product file type/size.</p>
                    </div>
                    <div className="space-y-2 rounded-md border border-border p-4 sm:col-span-2">
                      <Label htmlFor="p-previews">Preview images (optional, up to 10, JPEG/PNG/WebP, max 10MB each)</Label>
                      <Input id="p-previews" type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={uploading !== null} onChange={(e) => { void handleUpload("preview", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="text-xs text-muted-2">{uploading === "preview" ? "Uploading preview image(s)..." : `${form.previewImageFileIds.length}/10 preview image(s) uploaded.`}</p>
                      {form.previewNames.length > 0 ? (
                        <ul className="space-y-1 text-xs text-muted">
                          {form.previewNames.map((name, i) => (
                             <li key={`${name}-${i}`} className="flex items-center justify-between gap-2 rounded border border-border px-2 py-1">
                              <span className="truncate">{name}</span>
                              <button type="button" className="text-danger hover:underline" onClick={() => removePreview(i)}>Remove</button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={formSubmitting || uploading !== null}>
                      {formSubmitting ? "Saving..." : editingProductId ? "Save changes (resubmits for review)" : "Create product"}
                    </Button>
                    <Button type="button" variant="outline" disabled={formSubmitting || uploading !== null} onClick={() => { resetForm(); setNotice(null); setError(null); }}>
                      {editingProductId ? "Cancel edit" : "Reset"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-2">Uploads send raw file bytes with <code>x-original-filename</code> and <code>x-mime-type</code> headers. Private file contents are never exposed publicly.</p>
                </form>
              </CardContent>
            </Card>
          )}

          {!loading && tab === "orders" && (
            <Card>
              <CardHeader>
                <CardTitle>Orders</CardTitle>
                <CardDescription>Orders containing your products. Only your own order items and totals are shown.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  <select className="flex h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm" value={orderStatus} onChange={(e) => { setOrderStatus(e.target.value); setOrderPage(1); }}>
                    <option value="">All statuses</option>
                    {['PENDING_PAYMENT','PAID','FAILED','CANCELLED','REFUNDED'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <Input type="date" value={orderFrom} onChange={(e) => { setOrderFrom(e.target.value); setOrderPage(1); }} aria-label="From date" />
                  <Input type="date" value={orderTo} onChange={(e) => { setOrderTo(e.target.value); setOrderPage(1); }} aria-label="To date" />
                  <Button variant="outline" onClick={() => { setOrderPage(1); void load("orders", { ordersPage: 1 }); }}>Apply filters</Button>
                  <Button variant="ghost" onClick={() => { setOrderStatus(""); setOrderFrom(""); setOrderTo(""); setOrderPage(1); void load("orders", { ordersPage: 1, orderStatus: "", orderFrom: "", orderTo: "" }); }}>Clear</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Your items</th><th className="py-2 pr-3">Units</th><th className="py-2 pr-3">Your gross</th><th className="py-2">Date</th></tr></thead>
                    <tbody>
                      {(orders?.orders ?? []).map((o) => (
                        <tr key={o.id} className="border-b align-top last:border-0">
                          <td className="py-2 pr-3">
                            <div className="font-mono text-xs">{o.id}</div>
                            <div className="mt-1 text-xs text-muted-2">Buyer: <span className="font-mono">{o.buyerId}</span></div>
                          </td>
                          <td className="py-2 pr-3"><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge></td>
                          <td className="py-2 pr-3">
                            <ul className="space-y-1">
                              {o.items.map((it, idx) => (
                                <li key={`${o.id}-${it.productId}-${idx}`} className="text-xs">
                                  <span className="font-medium text-foreground">{it.productNameSnapshot}</span>
                                  <span className="text-muted-2"> Ã— {it.quantity} ({fmtMoney(it.lineTotal, o.currency)})</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="py-2 pr-3">{o.sellerUnits}</td>
                          <td className="py-2 pr-3">{fmtMoney(o.sellerGrossTotal, o.currency)}</td>
                          <td className="py-2">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                        </tr>
                      ))}
                      {(orders?.orders ?? []).length === 0 && <tr><td className="py-4 text-muted" colSpan={6}>No orders found for the selected filters.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <p className="text-muted">Total: {orders?.total ?? 0} Â· Page {orders?.currentPage ?? 1} of {Math.max(1, orders?.totalPages ?? 1)}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) <= 1} onClick={() => { const p = Math.max(1, (orders?.currentPage ?? 1) - 1); setOrderPage(p); void load("orders", { ordersPage: p }); }}>Previous</Button>
                    <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) >= (orders?.totalPages ?? 1)} onClick={() => { const p = (orders?.currentPage ?? 1) + 1; setOrderPage(p); void load("orders", { ordersPage: p }); }}>Next</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!loading && tab === "earnings" && earnings && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card><CardHeader className="pb-2"><CardDescription>Gross sales (realized)</CardDescription><CardTitle className="text-2xl">{fmtMoney(earnings.realized.grossSales, earnings.currency)}</CardTitle></CardHeader></Card>
                <Card><CardHeader className="pb-2"><CardDescription>Platform commission</CardDescription><CardTitle className="text-2xl">{fmtMoney(earnings.realized.platformCommission, earnings.currency)}</CardTitle></CardHeader></Card>
                <Card><CardHeader className="pb-2"><CardDescription>Net earnings (estimated)</CardDescription><CardTitle className="text-2xl">{fmtMoney(earnings.realized.netEarnings, earnings.currency)}</CardTitle></CardHeader></Card>
                <Card><CardHeader className="pb-2"><CardDescription>Paid orders / units</CardDescription><CardTitle className="text-2xl">{earnings.realized.orderCount} / {earnings.realized.unitsSold}</CardTitle></CardHeader></Card>
              </div>
              <Alert>
                <AlertTitle>Payout status</AlertTitle>
                <AlertDescription>
                  {earnings.payoutStatus.message}
                  {earnings.payoutStatus.hasPayoutRecord ? " A payout record exists." : " No payout/withdrawal record exists."}
                </AlertDescription>
              </Alert>
              <div className="grid gap-4 lg:grid-cols-3">
                {([
                  ["Realized (paid)", earnings.realized, "success"],
                  ["Refunded (excluded)", earnings.refunded, "danger"],
                  ["Pending payment (not realized)", earnings.pendingPayment, "warning"],
                ] as const).map(([title, block, tone]) => (
                  <Card key={title}>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base">{title}</CardTitle>
                        <Badge tone={tone}>{title.split(" ")[0]}</Badge>
                      </div>
                      <CardDescription>{block.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-muted">Gross sales</span><span className="font-medium">{fmtMoney(block.grossSales, earnings.currency)}</span></div>
                      <div className="flex justify-between"><span className="text-muted">Platform commission</span><span className="font-medium">{fmtMoney(block.platformCommission, earnings.currency)}</span></div>
                      <div className="flex justify-between"><span className="text-muted">Net earnings</span><span className="font-medium">{fmtMoney(block.netEarnings, earnings.currency)}</span></div>
                      <div className="flex justify-between"><span className="text-muted">Orders / units</span><span className="font-medium">{block.orderCount} / {block.unitsSold}</span></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="text-xs text-muted-2">Commission rate: {(earnings.commissionRate * 100).toFixed(0)}% platform / {(earnings.sellerEarningRate * 100).toFixed(0)}% seller. Earnings are calculated from real order data and are not marked as paid out.</p>
            </div>
          )}

          {!loading && tab === "analytics" && analytics && (
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Analytics filters</CardTitle><CardDescription>Filter analytics by date range. Trend uses the selected month window.</CardDescription></CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  <Input type="date" value={analyticsFrom} onChange={(e) => setAnalyticsFrom(e.target.value)} aria-label="Analytics from" />
                  <Input type="date" value={analyticsTo} onChange={(e) => setAnalyticsTo(e.target.value)} aria-label="Analytics to" />
                  <select className="flex h-10 w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm" value={analyticsMonths} onChange={(e) => setAnalyticsMonths(e.target.value)}>
                    {[3,6,12,24].map((m) => <option key={m} value={String(m)}>Last {m} months</option>)}
                  </select>
                  <Button variant="outline" onClick={() => void load("analytics")}>Apply</Button>
                  <Button variant="ghost" onClick={() => { setAnalyticsFrom(""); setAnalyticsTo(""); setAnalyticsMonths("12"); void load("analytics", { analyticsFrom: "", analyticsTo: "", analyticsMonths: "12" }); }}>Clear</Button>
                </CardContent>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  ["Gross sales", fmtMoney(analytics.totals.grossSales, analytics.currency)],
                  ["Commission", fmtMoney(analytics.totals.platformCommission, analytics.currency)],
                  ["Net earnings", fmtMoney(analytics.totals.netEarnings, analytics.currency)],
                  ["Units sold", analytics.totals.unitsSold],
                  ["Paid orders", analytics.totals.paidOrderCount],
                ].map(([label, value]) => (
                  <Card key={String(label)}><CardHeader className="pb-2"><CardDescription>{label as string}</CardDescription><CardTitle className="text-xl">{String(value)}</CardTitle></CardHeader></Card>
                ))}
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Sales trend</CardTitle><CardDescription>Paid-order trend (gross sales).</CardDescription></CardHeader>
                  <CardContent className="space-y-3">
                    {analytics.salesTrend.length === 0 ? <p className="text-sm text-muted">No sales trend data for the selected range.</p> : analytics.salesTrend.map((r) => {
                      const pct = Math.max(4, Math.round((r.grossSales / maxTrend) * 100));
                      return (
                        <div key={r.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-muted">{r.label}</span>
                            <span className="font-medium text-foreground">{fmtMoney(r.grossSales, analytics.currency)}</span>
                          </div>
                          <div className="h-2 rounded-full bg-surface-muted"><div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
                          <p className="text-xs text-muted-2">{r.unitsSold} units · {r.orderCount} orders · net {fmtMoney(r.netEarnings, analytics.currency)}</p>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Order status breakdown</CardTitle><CardDescription>All seller-related orders in the selected range.</CardDescription></CardHeader>
                  <CardContent className="space-y-2">
                    {Object.entries(analytics.orderStatusBreakdown).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
                        <span className="flex items-center gap-2"><Badge tone={statusTone(status)}>{status}</Badge></span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader><CardTitle>Top products</CardTitle><CardDescription>Best-selling products by gross sales (paid orders).</CardDescription></CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Units</th><th className="py-2 pr-3">Gross</th><th className="py-2 pr-3">Commission</th><th className="py-2">Net</th></tr></thead>
                    <tbody>
                      {analytics.topProducts.map((p) => (
                        <tr key={p.productId} className="border-b last:border-0">
                          <td className="py-2 pr-3">{p.productName}</td>
                          <td className="py-2 pr-3">{p.unitsSold}</td>
                          <td className="py-2 pr-3">{fmtMoney(p.grossSales, analytics.currency)}</td>
                          <td className="py-2 pr-3">{fmtMoney(p.platformCommission, analytics.currency)}</td>
                          <td className="py-2">{fmtMoney(p.netEarnings, analytics.currency)}</td>
                        </tr>
                      ))}
                      {analytics.topProducts.length === 0 && <tr><td className="py-4 text-muted" colSpan={5}>No product sales data for the selected range.</td></tr>}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          )}

          {!loading && tab === "reviews" && (
        <Card>
          <CardHeader>
            <CardTitle>Product Reviews</CardTitle>
            <CardDescription>Read-only reviews for your products (verified purchases).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Rating filter</label>
                <select className="rounded-md border border-border bg-surface px-3 py-2 text-sm" value={sellerReviewsRating} onChange={(e) => setSellerReviewsRating(e.target.value)}>
                  <option value="">All ratings</option>
                  {[5,4,3,2,1].map((n) => <option key={n} value={String(n)}>{n} stars</option>)}
                </select>
              </div>
              <Button variant="outline" onClick={() => { setSellerReviewsPage(1); void load("reviews", { reviewPage: 1 }); }}>Apply</Button>
              <Button variant="ghost" onClick={() => { setSellerReviewsRating(""); setSellerReviewsPage(1); void load("reviews", { reviewPage: 1, reviewRating: "" }); }}>Clear</Button>
            </div>
            {sellerReviews.length === 0 ? (
              <div className="rounded-md border border-border bg-surface-muted/30 p-6 text-sm text-muted">No reviews found for your products.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Reviewer</th><th className="py-2 pr-3">Rating</th><th className="py-2 pr-3">Comment</th><th className="py-2">Date</th></tr></thead>
                  <tbody>
                    {sellerReviews.map((r) => (
                      <tr key={r.id} className="border-b align-top last:border-0">
                        <td className="py-2 pr-3 font-mono text-xs">{r.productId}</td>
                        <td className="py-2 pr-3">{r.reviewer?.name ?? "Buyer"}</td>
                        <td className="py-2 pr-3">{r.rating}/5</td>
                        <td className="py-2 pr-3 max-w-md">{r.comment || <span className="text-muted">No comment</span>}</td>
                        <td className="py-2 whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-2">Total: {sellerReviewsTotal}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={sellerReviewsPage <= 1} onClick={() => { const p = Math.max(1, sellerReviewsPage - 1); setSellerReviewsPage(p); void load("reviews", { reviewPage: p }); }}>Previous</Button>
                <Button size="sm" variant="outline" disabled={sellerReviews.length < 10} onClick={() => { const p = sellerReviewsPage + 1; setSellerReviewsPage(p); void load("reviews", { reviewPage: p }); }}>Next</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && (tab === "profile" || tab === "settings") && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{tab === "profile" ? "Store profile" : "Settings"}</CardTitle>
                  <CardDescription>
                    {tab === "profile"
                      ? "Store information from your seller application (read-only)."
                      : "Account and store settings. Only supported read-only information is shown."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profileMissing ? (
                    <Alert>
                      <AlertTitle>No seller application found</AlertTitle>
                      <AlertDescription>No seller application record was returned for this account. If this account was promoted outside the normal application flow, store profile fields may be unavailable.</AlertDescription>
                    </Alert>
                  ) : null}
                  {profile ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div><p className="text-sm text-muted">Store name</p><p className="font-medium text-foreground">{profile.storeName}</p></div>
                      <div><p className="text-sm text-muted">Application status</p><div className="mt-1"><Badge tone={statusTone(profile.status)}>{profile.status}</Badge></div></div>
                      <div className="sm:col-span-2"><p className="text-sm text-muted">Store description</p><p className="mt-1 whitespace-pre-wrap text-foreground">{profile.storeDescription}</p></div>
                      <div><p className="text-sm text-muted">Created</p><p className="text-foreground">{fmtDate(profile.createdAt)}</p></div>
                      <div><p className="text-sm text-muted">Reviewed</p><p className="text-foreground">{fmtDate(profile.reviewedAt)}</p></div>
                    </div>
                  ) : null}

                  <div className="rounded-md border border-border bg-surface-muted/40 p-4 text-sm">
                    <p className="font-medium text-foreground">Read-only / limitations</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                      <li>No seller store-profile update API is exposed by the current backend; editing is not available here.</li>
                      <li>Role and account status are managed by backend/admin flows and are not editable from this dashboard.</li>
                      <li>Password/session/account security settings are not exposed by a seller-specific API in this project; use the normal sign-in flow.</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Account</CardTitle><CardDescription>Signed-in account (read-only).</CardDescription></CardHeader>
                <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                  <div><p className="text-muted">Name</p><p className="font-medium text-foreground">{user.name}</p></div>
                  <div><p className="text-muted">Email</p><p className="font-medium text-foreground">{user.email}</p></div>
                  <div><p className="text-muted">Role</p><p className="font-medium text-foreground">{user.role}</p></div>
                  <div><p className="text-muted">Status</p><p className="font-medium text-foreground">{user.status}</p></div>
                </CardContent>
              </Card>
            </div>
          )}

          {!loading && tab === "overview" && !overview && !error && (
            <Card><CardContent className="py-8 text-sm text-muted">No overview data available.</CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}

