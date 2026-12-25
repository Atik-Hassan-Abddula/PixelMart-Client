"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { DashboardBrand, DashboardSidebar, DashboardSidebarContent, DashboardSidebarFooter, DashboardSidebarGroupLabel, DashboardSidebarHeader, DashboardSidebarInset, DashboardSidebarNav, DashboardSidebarProvider, DashboardSidebarTrigger } from "@/components/ui/dashboard-shell";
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
import { SellerVerificationPanel } from "@/components/dashboard/seller-verification-panel";
import { API_BASE_URL } from "@/lib/public-api";
import { StatCard } from "@/components/dashboard/dashboard-ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Clock3, PackageCheck, TrendingUp, UserCircle2, Users } from "lucide-react";
import {
  BarChart3,
  DollarSign,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  ShieldCheck,
  Store,
  Star,
  Wallet,
} from "lucide-react";

type Tab =
  | "overview"
  | "products"
  | "add-product"
  | "orders"
  | "earnings"
  | "analytics"
  | "reviews"
  | "verification"
  | "profile"
  | "settings";

function pickSellerTab(value: string | null): Tab {
  if (
    value === "overview" ||
    value === "products" ||
    value === "add-product" ||
    value === "orders" ||
    value === "earnings" ||
    value === "analytics" ||
    value === "reviews" ||
    value === "verification" ||
    value === "profile" ||
    value === "settings"
  ) {
    return value;
  }
  return "overview";
}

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

type SellerOrderBuyer = { id: string; name: string; email: string | null };
type SellerOrderItem = {
  productId: string;
  productNameSnapshot: string;
  thumbnailFileId: string | null;
  unitPrice: number;
  discountPrice: number | null;
  effectivePrice: number;
  quantity: number;
  lineTotal: number;
  sellerGross?: number;
  platformCommission?: number;
  sellerNetEarnings?: number;
  earningsRealized?: boolean;
};

type SellerOrder = {
  id: string;
  buyerId: string;
  buyer?: SellerOrderBuyer;
  currency: string;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  sellerGrossTotal: number;
  platformCommission?: number;
  sellerNetEarnings?: number;
  earningsRealized?: boolean;
  sellerUnits: number;
  itemCount: number;
  items: SellerOrderItem[];
};

type OrdersResponse = {
  orders: SellerOrder[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

type SellerOrderDetail = {
  id: string;
  orderId: string;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  currency: string;
  buyer: SellerOrderBuyer;
  items: SellerOrderItem[];
  sellerTotals: {
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
    earningsRealized: boolean;
    units: number;
    itemCount: number;
  };
  payment: {
    id: string;
    status: string;
    provider: string;
    amount: number;
    currency: string;
    paidAt: string | null;
    refundedAt: string | null;
    createdAt: string | null;
    updatedAt: string | null;
  } | null;
  refund: { isRefunded: boolean; refundedAt: string | null; note: string };
};

type SellerCustomerSummary = {
  totalUniqueCustomers: number;
  totalPaidPurchases: number;
  totalRefundedPurchases: number;
  totalSellerEarningsFromPaidSales: number;
  currency: string;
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
  const searchParams = useSearchParams();
  const { user, isPending, isAuthenticated } = useAuthSession();
  const tab = pickSellerTab(searchParams.get("tab"));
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
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFrom, setOrderFrom] = useState("");
  const [orderTo, setOrderTo] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [orderSummary, setOrderSummary] = useState<SellerCustomerSummary | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderDetail, setOrderDetail] = useState<SellerOrderDetail | null>(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);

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
  const [confirmProductAction, setConfirmProductAction] = useState<null | { kind: "archive" | "delete"; product: SellerProduct }>(null);
  const [actionPending, setActionPending] = useState(false);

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
    orderSearch?: string;
    orderFrom?: string;
    orderTo?: string;
    analyticsFrom?: string;
    analyticsTo?: string;
    analyticsMonths?: string;
    reviewPage?: number;
    reviewRating?: string;
  }) => {
    if (current === "verification") {
      setError(null);
      setLoading(false);
      return;
    }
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
        const search = opts?.orderSearch ?? orderSearch;
        const from = opts?.orderFrom ?? orderFrom;
        const to = opts?.orderTo ?? orderTo;
        params.set("page", String(page));
        params.set("limit", "10");
        if (status) params.set("paymentStatus", status);
        if (search.trim()) params.set("search", search.trim());
        if (from) params.set("from", new Date(from).toISOString());
        if (to) params.set("to", new Date(`${to}T23:59:59.999`).toISOString());
        const [ordersRes, summaryRes] = await Promise.all([
          api<OrdersResponse>(`/api/seller/orders?${params.toString()}`),
          api<SellerCustomerSummary>("/api/seller/orders/summary"),
        ]);
        setOrders(ordersRes);
        setOrderSummary(summaryRes);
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
  }, [orderPage, orderStatus, orderSearch, orderFrom, orderTo, analyticsFrom, analyticsTo, analyticsMonths, sellerReviewsPage, sellerReviewsRating]);

  useEffect(() => {
    if (!isActiveSeller) return;
    const t = setTimeout(() => {
      void load(tab);
    }, 0);
    return () => clearTimeout(t);
  }, [tab, isActiveSeller, load]);

  async function loadOrderDetail(orderId: string) {
    setOrderDetailLoading(true);
    setSelectedOrderId(orderId);
    setError(null);
    try {
      const detail = await api<SellerOrderDetail>(`/api/seller/orders/${encodeURIComponent(orderId)}`);
      setOrderDetail(detail);
    } catch (e: unknown) {
      setOrderDetail(null);
      const msg = e instanceof Error ? e.message : "Failed to load order details.";
      setError(msg);
      toast.error(msg);
    } finally {
      setOrderDetailLoading(false);
    }
  }

  function replaceTabInUrl(next: Tab) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`/dashboard/seller?${params.toString()}`, { scroll: false });
  }

  function goTab(next: Tab) {
    setNotice(null);
    setError(null);
    if (next !== "orders") {
      setSelectedOrderId(null);
      setOrderDetail(null);
    }
    replaceTabInUrl(next);
  }

  async function act(fn: () => Promise<void>, success: string): Promise<boolean> {
    setError(null);
    setNotice(null);
    setActionPending(true);
    try {
      await fn();
      setNotice(success);
      toast.success(success);
      await load(tab);
      return true;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Action failed.";
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setActionPending(false);
    }
  }

  function startEdit(p: SellerProduct) {
    setEditingProductId(p.id);
    setForm(formFromProduct(p));
    setDetailProduct(null);
    setNotice(null);
    setError(null);
    replaceTabInUrl("add-product");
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
        const msg = "You can upload at most 10 preview images.";
        setError(msg); toast.error(msg);
        return;
      }
      if (files.length > remaining) {
        const msg = `You can add ${remaining} more preview image(s) (max 10).`;
        setError(msg); toast.error(msg);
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
      const msg = "Please wait for the current upload to finish.";
      setError(msg); toast.error(msg);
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
      // Switching the URL tab triggers the tab effect, which reloads the products list.
      replaceTabInUrl("products");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save product.";
      setError(msg);
      toast.error(msg);
    } finally {
      setFormSubmitting(false);
    }
  }

  async function confirmArchive(p: SellerProduct) {
    return act(() => api(`/api/seller/products/${p.id}/archive`, { method: "PATCH" }), "Product archived.");
  }

  async function confirmDelete(p: SellerProduct) {
    return act(() => api(`/api/seller/products/${p.id}`, { method: "DELETE" }), "Product deleted.");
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

  const navItems: { id: Tab | "my-profile"; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "My Products", icon: Package },
    { id: "add-product", label: editingProductId ? "Edit Product" : "Add Product", icon: PlusCircle },
    { id: "orders", label: "Customer Orders", icon: ShoppingBag },
    { id: "earnings", label: "Earnings", icon: DollarSign },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "verification", label: "Verification", icon: ShieldCheck },
    { id: "profile", label: "Store Profile", icon: Store },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "my-profile", label: "My Profile", icon: UserCircle2 },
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
    <DashboardSidebarProvider>
      <div className="dashboard-glass min-h-[calc(100dvh-4rem)] bg-background lg:flex">
        <DashboardSidebar>
          <DashboardSidebarHeader>
            <DashboardBrand subtitle="Seller dashboard" />
          </DashboardSidebarHeader>
          <DashboardSidebarContent>
            <DashboardSidebarGroupLabel>Seller workspace</DashboardSidebarGroupLabel>
            <DashboardSidebarNav items={navItems} activeId={tab} onSelect={(id) => { if (id === "my-profile") { router.push("/dashboard/profile"); return; } goTab(id as Tab); }} />
          </DashboardSidebarContent>
          <DashboardSidebarFooter>
            <p className="text-xs text-muted">Seller workspace</p>
          </DashboardSidebarFooter>
        </DashboardSidebar>

        <DashboardSidebarInset>
          <div className="container-shell py-6 pb-24 sm:py-8 sm:pb-8">
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DashboardSidebarTrigger className="shrink-0" />
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => void load(tab)} disabled={loading || uploading !== null || formSubmitting}>
                  Refresh
                </Button>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand">Seller</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Seller Dashboard</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Manage your products, orders, earnings, and store profile.</p>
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

          {!loading && tab === "overview" && overview && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total products" value={String(overview.totals?.totalProducts ?? 0)} icon={Package} tone="blue" />
                <StatCard label="Approved" value={String(overview.totals?.approvedProducts ?? 0)} icon={PackageCheck} tone="emerald" />
                <StatCard label="Pending review" value={String(overview.totals?.pendingProducts ?? 0)} icon={Clock3} tone="amber" />
                <StatCard label="Units sold" value={String(overview.totals?.totalSoldUnits ?? 0)} icon={ShoppingBag} tone="violet" />
                <StatCard label="Gross sales" value={fmtMoney(overview.totals?.grossSales, currency)} icon={DollarSign} tone="emerald" description="Realized gross sales" />
                <StatCard label="Platform commission" value={fmtMoney(overview.totals?.platformCommission, currency)} icon={TrendingUp} tone="slate" description="Platform fee (10%)" />
                <StatCard label="Estimated earnings" value={fmtMoney(overview.totals?.estimatedSellerEarnings, currency)} icon={DollarSign} tone="emerald" description="Net after commission" />
                <StatCard label="Avg. rating" value={overview.totals?.averageProductRating == null ? "No reviews" : `${overview.totals.averageProductRating} (${overview.totals.reviewCount ?? 0})`} icon={Star} tone="amber" description={overview.totals?.averageProductRating == null ? "No ratings yet" : "Across product reviews"} />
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
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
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
                  <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
                    <table className="w-full min-w-[680px] text-sm">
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
                <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
                  <table className="w-full min-w-[680px] text-sm">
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
                <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div>
                    <CardTitle>My products</CardTitle>
                    <CardDescription>Create, review, edit, archive, or delete your products. Edits are resubmitted for admin review.</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => { resetForm(); goTab("add-product"); }}>Add product</Button>
                </CardHeader>
                <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
                  <table className="w-full min-w-[680px] text-sm">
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
                              {p.status !== "ARCHIVED" ? <Button size="sm" variant="ghost" onClick={() => setConfirmProductAction({ kind: "archive", product: p })}>Archive</Button> : null}
                              <Button size="sm" variant="ghost" className="text-danger hover:text-danger" onClick={() => setConfirmProductAction({ kind: "delete", product: p })}>Delete</Button>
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
                  <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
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
                    <div className="sm:col-span-2"><span className="text-muted">Full description:</span> <p className="mt-1 whitespace-pre-wrap break-words text-foreground">{detailProduct.fullDescription}</p></div>
                    <div><span className="text-muted">Tags:</span> {detailProduct.tags.length ? detailProduct.tags.join(", ") : "-"}</div>
                    <div><span className="text-muted">File:</span> {detailProduct.fileType} ({fmtBytes(detailProduct.fileSize)})</div>
                    <div><span className="text-muted">Preview images:</span> {detailProduct.previewImageFileIds.length}</div>
                    <div><span className="text-muted">Created:</span> {fmtDate(detailProduct.createdAt)}</div>
                    {detailProduct.rejectionReason ? <div className="sm:col-span-2 rounded-md border border-red-200 bg-red-50 p-3 text-danger dark:border-red-500/30 dark:bg-red-500/10"><span className="font-medium">Rejection reason:</span> {detailProduct.rejectionReason}</div> : null}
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
                      <select id="p-category" className="flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} required>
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
                      <textarea id="p-short" className="flex min-h-[84px] w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={form.shortDescription} onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))} maxLength={300} required />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="p-full">Full description *</Label>
                      <textarea id="p-full" className="flex min-h-[140px] w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={form.fullDescription} onChange={(e) => setForm((f) => ({ ...f, fullDescription: e.target.value }))} maxLength={5000} required />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5">
                      <Label htmlFor="p-thumb">Thumbnail image * (JPEG/PNG/WebP, max 5MB)</Label>
                      <Input id="p-thumb" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={uploading !== null} onChange={(e) => { void handleUpload("thumbnail", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="break-all text-xs text-muted-2">{uploading === "thumbnail" ? "Uploading thumbnail..." : form.thumbnailName ? `Selected: ${form.thumbnailName}` : "No thumbnail uploaded."}</p>
                    </div>
                    <div className="space-y-2 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5">
                      <Label htmlFor="p-digital">Digital product file * (PDF/ZIP/EPUB/PSD, max 500MB)</Label>
                      <Input id="p-digital" type="file" accept=".pdf,.zip,.epub,.psd,application/pdf,application/zip,application/x-zip-compressed,application/epub+zip,image/vnd.adobe.photoshop,application/x-photoshop" disabled={uploading !== null} onChange={(e) => { void handleUpload("digital", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="break-all text-xs text-muted-2">{uploading === "digital" ? "Uploading digital file..." : form.digitalName ? `Selected: ${form.digitalName} (${form.fileType || "unknown"}, ${fmtBytes(form.fileSize)})` : "No digital file uploaded."}</p>
                      <p className="text-xs text-muted-2">The server validates file type/signature and uses stored metadata for product file type/size.</p>
                    </div>
                    <div className="space-y-2 rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 sm:col-span-2">
                      <Label htmlFor="p-previews">Preview images (optional, up to 10, JPEG/PNG/WebP, max 10MB each)</Label>
                      <Input id="p-previews" type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={uploading !== null} onChange={(e) => { void handleUpload("preview", e.target.files); e.currentTarget.value = ""; }} />
                      <p className="text-xs text-muted-2">{uploading === "preview" ? "Uploading preview image(s)..." : `${form.previewImageFileIds.length}/10 preview image(s) uploaded.`}</p>
                      {form.previewNames.length > 0 ? (
                        <ul className="space-y-1 text-xs text-muted">
                          {form.previewNames.map((name, i) => (
                             <li key={`${name}-${i}`} className="flex items-center justify-between gap-2 rounded border border-border px-2 py-1">
                              <span className="min-w-0 flex-1 truncate">{name}</span>
                              <button type="button" className="shrink-0 text-danger hover:underline" onClick={() => removePreview(i)}>Remove</button>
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
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total unique customers" value={String(orderSummary?.totalUniqueCustomers ?? 0)} icon={Users} tone="blue" />
                <StatCard label="Paid purchases" value={String(orderSummary?.totalPaidPurchases ?? 0)} icon={PackageCheck} tone="emerald" />
                <StatCard label="Refunded purchases" value={String(orderSummary?.totalRefundedPurchases ?? 0)} icon={Clock3} tone="rose" description="Refunded orders are not realized earnings" />
                <StatCard label="Realized seller earnings" value={fmtMoney(orderSummary?.totalSellerEarningsFromPaidSales ?? 0, orderSummary?.currency || currency)} icon={DollarSign} tone="emerald" description="From paid sales" />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Customer Orders</CardTitle>
                  <CardDescription>Orders containing your products. Only your own order items, buyer details for those purchases, and seller totals are shown.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
                    <Input placeholder="Search buyer name/email or order ID" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} aria-label="Search orders" />
                    <select className="flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm" value={orderStatus} onChange={(e) => { setOrderStatus(e.target.value); setOrderPage(1); }}>
                      <option value="">All statuses</option>
                      {["PENDING_PAYMENT","PAID","FAILED","CANCELLED","REFUNDED"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <Input type="date" value={orderFrom} onChange={(e) => { setOrderFrom(e.target.value); setOrderPage(1); }} aria-label="From date" />
                    <Input type="date" value={orderTo} onChange={(e) => { setOrderTo(e.target.value); setOrderPage(1); }} aria-label="To date" />
                    <Button variant="outline" onClick={() => { setOrderPage(1); void load("orders", { ordersPage: 1 }); }}>Apply</Button>
                    <Button variant="ghost" onClick={() => { setOrderSearch(""); setOrderStatus(""); setOrderFrom(""); setOrderTo(""); setOrderPage(1); setSelectedOrderId(null); setOrderDetail(null); void load("orders", { ordersPage: 1, orderStatus: "", orderSearch: "", orderFrom: "", orderTo: "" }); }}>Clear</Button>
                  </div>

                  <div className="max-w-full overflow-x-auto overscroll-x-contain">
                    <table className="w-full min-w-[680px] text-sm">
                      <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Buyer</th><th className="py-2 pr-3">Product(s)</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Gross / Net</th><th className="py-2 pr-3">Date</th><th className="py-2">Action</th></tr></thead>
                      <tbody>
                        {(orders?.orders ?? []).map((o) => {
                          const primary = o.items[0];
                          const extra = Math.max(0, o.items.length - 1);
                          return (
                          <tr key={o.id} className="border-b align-top last:border-0">
                            <td className="py-2 pr-3">
                              <div className="font-mono text-xs">{o.id}</div>
                              <div className="mt-1 text-xs text-muted-2">{o.sellerUnits} unit(s)</div>
                            </td>
                            <td className="py-2 pr-3">
                              <div className="font-medium text-foreground">{o.buyer?.name || "Unknown buyer"}</div>
                              <div className="text-xs text-muted-2 break-all">{o.buyer?.email || "Email unavailable"}</div>
                            </td>
                            <td className="py-2 pr-3">
                              <div className="text-foreground">{primary?.productNameSnapshot || "Product"}</div>
                              {extra > 0 ? <div className="text-xs text-muted-2">+{extra} more item(s)</div> : null}
                            </td>
                            <td className="py-2 pr-3">
                              <div className="flex flex-wrap gap-1">
                                <Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge>
                                {o.paymentStatus === "REFUNDED" ? <Badge tone="danger">Refunded</Badge> : null}
                              </div>
                            </td>
                            <td className="py-2 pr-3">
                              <div>{fmtMoney(o.sellerGrossTotal, o.currency)}</div>
                              <div className="text-xs text-muted-2">Net: {fmtMoney(o.sellerNetEarnings ?? 0, o.currency)}{o.earningsRealized ? "" : " (not realized)"}</div>
                            </td>
                            <td className="py-2 pr-3">{fmtDate(o.paidAt ?? o.createdAt)}</td>
                            <td className="py-2"><Button size="sm" variant="outline" onClick={() => void loadOrderDetail(o.id)}>View details</Button></td>
                          </tr>
                        );})}
                        {(orders?.orders ?? []).length === 0 && <tr><td className="py-4 text-muted" colSpan={7}>No customer orders found for the selected filters.</td></tr>}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
                    <p className="text-muted">Total: {orders?.total ?? 0} · Page {orders?.currentPage ?? 1} of {Math.max(1, orders?.totalPages ?? 1)}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) <= 1} onClick={() => { const p = Math.max(1, (orders?.currentPage ?? 1) - 1); setOrderPage(p); void load("orders", { ordersPage: p }); }}>Previous</Button>
                      <Button size="sm" variant="outline" disabled={(orders?.currentPage ?? 1) >= (orders?.totalPages ?? 1)} onClick={() => { const p = (orders?.currentPage ?? 1) + 1; setOrderPage(p); void load("orders", { ordersPage: p }); }}>Next</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {(selectedOrderId || orderDetailLoading) && (
                <Card>
                  <CardHeader className="flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <CardTitle>Customer order details</CardTitle>
                      <CardDescription className="break-all">{selectedOrderId ? `Order ${selectedOrderId}` : "Loading order..."}</CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => { setSelectedOrderId(null); setOrderDetail(null); }}>Close</Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {orderDetailLoading ? <div className="space-y-2"><Skeleton className="h-5 w-48" /><Skeleton className="h-24 w-full" /></div> : null}
                    {!orderDetailLoading && !orderDetail ? <p className="text-sm text-muted">Order details could not be loaded.</p> : null}
                    {!orderDetailLoading && orderDetail && (
                      <div className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                          <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                            <p className="font-medium text-foreground">Buyer information</p>
                            <div className="mt-2 space-y-1 text-muted"><p><span className="text-muted-2">Name:</span> <span className="text-foreground">{orderDetail.buyer.name}</span></p><p className="break-all"><span className="text-muted-2">Email:</span> <span className="text-foreground">{orderDetail.buyer.email || "Unavailable"}</span></p></div>
                          </div>
                          <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                            <p className="font-medium text-foreground">Order information</p>
                            <div className="mt-2 space-y-1 text-muted"><p><span className="text-muted-2">Order ID:</span> <span className="break-all font-mono text-xs text-foreground">{orderDetail.orderId}</span></p><p><span className="text-muted-2">Purchase date:</span> <span className="text-foreground">{fmtDate(orderDetail.paidAt ?? orderDetail.createdAt)}</span></p><p><span className="text-muted-2">Payment status:</span> <Badge tone={statusTone(orderDetail.paymentStatus)}>{orderDetail.paymentStatus}</Badge></p></div>
                          </div>
                          <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                            <p className="font-medium text-foreground">Payment / refund</p>
                            <div className="mt-2 space-y-1 text-muted"><p><span className="text-muted-2">Payment status:</span> <span className="text-foreground">{orderDetail.payment?.status || orderDetail.paymentStatus}</span></p><p><span className="text-muted-2">Refunded:</span> <span className="text-foreground">{orderDetail.refund.isRefunded ? "Yes" : "No"}</span></p><p><span className="text-muted-2">Refunded at:</span> <span className="text-foreground">{fmtDate(orderDetail.refund.refundedAt)}</span></p></div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5">
                          <p className="text-sm font-medium text-foreground">Purchased product(s) (your items only)</p>
                          <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain">
                            <table className="w-full min-w-[680px] text-sm">
                              <thead><tr className="border-b text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Qty</th><th className="py-2 pr-3">Unit</th><th className="py-2 pr-3">Line total</th><th className="py-2 pr-3">Commission</th><th className="py-2">Net earnings</th></tr></thead>
                              <tbody>
                                {orderDetail.items.map((it, idx) => (
                                  <tr key={`${orderDetail.id}-${it.productId}-${idx}`} className="border-b last:border-0">
                                    <td className="py-2 pr-3">
                                      <div className="font-medium text-foreground">{it.productNameSnapshot}</div>
                                      <div className="text-xs text-muted-2">Product ID: <span className="font-mono">{it.productId}</span></div>
                                    </td>
                                    <td className="py-2 pr-3">{it.quantity}</td>
                                    <td className="py-2 pr-3">{fmtMoney(it.effectivePrice, orderDetail.currency)}</td>
                                    <td className="py-2 pr-3">{fmtMoney(it.lineTotal, orderDetail.currency)}</td>
                                    <td className="py-2 pr-3">{fmtMoney(it.platformCommission ?? 0, orderDetail.currency)}</td>
                                    <td className="py-2">{fmtMoney(it.sellerNetEarnings ?? 0, orderDetail.currency)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                            <p className="font-medium text-foreground">Seller earnings breakdown</p>
                            <div className="mt-2 space-y-1 text-muted"><p><span className="text-muted-2">Gross sales (your items):</span> <span className="text-foreground">{fmtMoney(orderDetail.sellerTotals.grossSales, orderDetail.currency)}</span></p><p><span className="text-muted-2">Platform commission:</span> <span className="text-foreground">{fmtMoney(orderDetail.sellerTotals.platformCommission, orderDetail.currency)}</span></p><p><span className="text-muted-2">Net earnings:</span> <span className="text-foreground">{fmtMoney(orderDetail.sellerTotals.netEarnings, orderDetail.currency)}</span></p><p><span className="text-muted-2">Realized:</span> <span className="text-foreground">{orderDetail.sellerTotals.earningsRealized ? "Yes (PAID)" : "No (not a realized paid sale)"}</span></p></div>
                          </div>
                          <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                            <p className="font-medium text-foreground">Notes</p>
                            <p className="mt-2 text-muted">{orderDetail.refund.note}</p>
                            <p className="mt-2 text-xs text-muted-2">Only your items from this order are shown. Buyer contact is limited to name/email for order fulfillment context.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {!loading && tab === "earnings" && earnings && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Gross sales (realized)" value={fmtMoney(earnings.realized.grossSales, earnings.currency)} icon={DollarSign} tone="emerald" />
                <StatCard label="Platform commission" value={fmtMoney(earnings.realized.platformCommission, earnings.currency)} icon={TrendingUp} tone="slate" description="Platform fee (10%)" />
                <StatCard label="Net earnings (estimated)" value={fmtMoney(earnings.realized.netEarnings, earnings.currency)} icon={Wallet} tone="emerald" description="Net after commission" />
                <StatCard label="Paid orders / units" value={`${earnings.realized.orderCount} / ${earnings.realized.unitsSold}`} icon={ShoppingBag} tone="blue" description="Paid orders / units sold" />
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
                  <select className="flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm" value={analyticsMonths} onChange={(e) => setAnalyticsMonths(e.target.value)}>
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
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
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
                        <span className="flex flex-wrap items-center gap-2"><Badge tone={statusTone(status)}>{status}</Badge></span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader><CardTitle>Top products</CardTitle><CardDescription>Best-selling products by gross sales (paid orders).</CardDescription></CardHeader>
                <CardContent className="max-w-full overflow-x-auto overscroll-x-contain">
                  <table className="w-full min-w-[680px] text-sm">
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
              <div className="max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[680px] text-sm">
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-2">Total: {sellerReviewsTotal}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={sellerReviewsPage <= 1} onClick={() => { const p = Math.max(1, sellerReviewsPage - 1); setSellerReviewsPage(p); void load("reviews", { reviewPage: p }); }}>Previous</Button>
                <Button size="sm" variant="outline" disabled={sellerReviews.length < 10} onClick={() => { const p = sellerReviewsPage + 1; setSellerReviewsPage(p); void load("reviews", { reviewPage: p }); }}>Next</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "verification" && (
        <SellerVerificationPanel />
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
                      <div className="sm:col-span-2"><p className="text-sm text-muted">Store description</p><p className="mt-1 whitespace-pre-wrap break-words text-foreground">{profile.storeDescription}</p></div>
                      <div><p className="text-sm text-muted">Created</p><p className="text-foreground">{fmtDate(profile.createdAt)}</p></div>
                      <div><p className="text-sm text-muted">Reviewed</p><p className="text-foreground">{fmtDate(profile.reviewedAt)}</p></div>
                    </div>
                  ) : null}

                  <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-4 sm:p-5 text-sm">
                    <p className="font-medium text-foreground">Read-only / limitations</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                      <li>No seller store-profile update API is exposed by the current backend; editing is not available here.</li>
                      <li>Role and account status are managed by backend/admin flows and are not editable from this dashboard.</li>
                      <li>Password/session/account security settings are not exposed by a seller-specific API in this project; use the normal sign-in flow.</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

            </div>
          )}

          {!loading && tab === "overview" && !overview && !error && (
            <Card><CardContent className="py-8 text-sm text-muted">No overview data available.</CardContent></Card>
          )}
            </div>
          </div>
        </DashboardSidebarInset>
      </div>

      <div className="dashboard-glass">
        <ConfirmDialog
          open={!!confirmProductAction}
          title={confirmProductAction?.kind === "delete" ? "Delete product?" : "Archive product?"}
          description={confirmProductAction?.kind === "delete"
            ? `Delete "${confirmProductAction.product.name}" permanently? This cannot be undone. The server will only remove storage files that are not referenced elsewhere.`
            : `Archive "${confirmProductAction?.product.name ?? "this product"}"? Archived products are removed from the active catalog.`}
          confirmLabel={confirmProductAction?.kind === "delete" ? "Delete product" : "Archive product"}
          confirmingLabel={confirmProductAction?.kind === "delete" ? "Deleting..." : "Archiving..."}
          confirmVariant="destructive"
          confirming={actionPending && !!confirmProductAction}
          onCancel={() => { if (!actionPending) setConfirmProductAction(null); }}
          onConfirm={() => {
            if (!confirmProductAction || actionPending) return;
            const target = confirmProductAction;
            void (async () => {
              const ok = target.kind === "delete" ? await confirmDelete(target.product) : await confirmArchive(target.product);
              if (ok) setConfirmProductAction(null);
            })();
          }}
        />
      </div>
    </DashboardSidebarProvider>
  );
}









