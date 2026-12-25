export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000").replace(/\/$/, "");

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
};

export type PublicProduct = {
  id: string;
  name: string;
  shortDescription: string;
  regularPrice: number;
  discountPrice: number | null;
  effectivePrice: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  thumbnailAvailable: boolean;
  previewImageCount: number;
  seller: { id: string; name: string; isVerified?: boolean } | null;
  category: { id: string; name: string; slug: string } | null;
  averageRating: number | null;
  reviewCount: number;
  salesCount: number;
  createdAt: string | null;
  updatedAt: string | null;
};

export type PublicProductDetail = PublicProduct & {
  fullDescription: string;
};

export type ProductReview = {
  id: string;
  productId: string;
  buyerId: string;
  orderId: string;
  rating: number;
  comment: string | null;
  visibilityStatus: "VISIBLE" | "HIDDEN";
  reviewer: { id: string; name: string } | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type PaginatedProductReviews = {
  reviews: ProductReview[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

export type PaginatedProducts = {
  products: PublicProduct[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

export type PublicCreator = {
  id: string;
  name: string;
  profileImage: string | null;
  publishedProductCount: number;
};

export type PublicReview = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string | null;
  reviewer: {
    id: string | null;
    displayName: string;
    profileImage: string | null;
  };
  product: {
    id: string | null;
    name: string | null;
    thumbnailAvailable: boolean;
  };
};

export type PaginatedReviews = {
  reviews: PublicReview[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type CheckoutSessionItem = {
  productId: string;
  quantity: number;
};

export type CheckoutSessionRequest = {
  items: CheckoutSessionItem[];
  checkoutIdempotencyKey: string;
};

export type CheckoutSessionResponse = {
  orderId: string;
  paymentId: string;
  checkoutSessionId: string;
  checkoutUrl: string;
  reused: boolean;
};

function createCheckoutIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for older browsers; still unique enough for client-side idempotency.
  const random = Math.random().toString(16).slice(2);
  return `pm_${Date.now()}_${random}`;
}

export const MAX_CHECKOUT_QUANTITY_PER_PRODUCT = 4;

export async function createCheckoutSession(
  itemsInput: Array<{ productId: string; quantity: number }>,
): Promise<CheckoutSessionResponse> {
  const seen = new Set<string>();
  const items: CheckoutSessionItem[] = [];
  for (const item of itemsInput) {
    const productId = String(item.productId || "").trim();
    if (!productId || seen.has(productId)) continue; // one row per product; backend also rejects duplicates
    seen.add(productId);
    const qty = Number(item.quantity);
    const quantity = Number.isInteger(qty) && qty > 0 ? Math.min(qty, MAX_CHECKOUT_QUANTITY_PER_PRODUCT) : 1;
    items.push({ productId, quantity });
  }
  const payload: CheckoutSessionRequest = {
    items,
    checkoutIdempotencyKey: createCheckoutIdempotencyKey(),
  };

  const res = await fetch(`${API_BASE_URL}/api/payments/checkout`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  let payloadJson: unknown = null;
  try {
    payloadJson = await res.json();
  } catch {
    payloadJson = null;
  }

  if (!res.ok) {
    const message =
      typeof payloadJson === "object" &&
      payloadJson !== null &&
      "message" in payloadJson &&
      typeof (payloadJson as { message?: unknown }).message === "string"
        ? (payloadJson as { message: string }).message
        : "";
    throw new ApiError(message || "Checkout request failed.", res.status);
  }

  const data =
    typeof payloadJson === "object" && payloadJson !== null && "data" in payloadJson
      ? (payloadJson as { data?: unknown }).data
      : null;

  if (
    typeof data !== "object" ||
    data === null ||
    typeof (data as { checkoutUrl?: unknown }).checkoutUrl !== "string" ||
    typeof (data as { checkoutSessionId?: unknown }).checkoutSessionId !== "string"
  ) {
    throw new ApiError("Checkout response was invalid.", 500);
  }

  return data as CheckoutSessionResponse;
}

async function fetchJson<T>(path: string, init?: RequestInit & { timeoutMs?: number }): Promise<T> {
  const { timeoutMs = 15000, ...rest } = (init ?? {}) as RequestInit & { timeoutMs?: number };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        Accept: "application/json",
        ...(rest.headers || {}),
      },
      cache: "no-store",
      signal: controller.signal,
    });

    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      // ignore parse error
    }

    if (!res.ok) {
      const message =
        typeof payload === "object" && payload !== null && "message" in payload && typeof (payload as { message?: unknown }).message === "string"
          ? ((payload as { message: string }).message)
          : `Request failed (${res.status}).`;
      throw new ApiError(message, res.status);
    }

    return (payload as ApiEnvelope<T>).data;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") {
      throw new ApiError("Request timed out. Please check your connection and try again.", 408);
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

export function getProductThumbnailUrl(productId: string): string {
  return `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/thumbnail`;
}

export function getProductPreviewUrl(productId: string, index: number): string {
  return `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/previews/${index}`;
}

export async function getPublicProductById(productId: string): Promise<PublicProductDetail> {
  return fetchJson<PublicProductDetail>(`/api/products/${encodeURIComponent(productId)}`);
}

export async function getProductReviews(
  productId: string,
  params: { page?: number; limit?: number } = {},
): Promise<PaginatedProductReviews> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJson<PaginatedProductReviews>(
    `/api/reviews/product/${encodeURIComponent(productId)}${qs ? `?${qs}` : ""}`,
  );
}

async function fetchJsonAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  let payload: unknown = null;
  try { payload = await res.json(); } catch { payload = null; }
  if (!res.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload && typeof (payload as { message?: unknown }).message === "string"
        ? ((payload as { message: string }).message)
        : `Request failed (${res.status}).`;
    throw new ApiError(message, res.status);
  }
  return (payload as ApiEnvelope<T>).data;
}

export type MyReview = ProductReview & { productName?: string | null };
export type PaginatedMyReviews = { reviews: ProductReview[]; total: number; currentPage: number; totalPages: number; pageSize: number };

export async function getMyReviews(params: { page?: number; limit?: number } = {}): Promise<PaginatedMyReviews> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJsonAuth<PaginatedMyReviews>(`/api/reviews/me${qs ? `?${qs}` : ""}`);
}

export async function createProductReview(productId: string, input: { orderId: string; rating: number; comment?: string }): Promise<ProductReview> {
  return fetchJsonAuth<ProductReview>(`/api/reviews/product/${encodeURIComponent(productId)}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateMyReviewApi(reviewId: string, input: { rating?: number; comment?: string }): Promise<ProductReview> {
  return fetchJsonAuth<ProductReview>(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deleteMyReviewApi(reviewId: string): Promise<{ id: string; deleted: boolean }> {
  return fetchJsonAuth<{ id: string; deleted: boolean }>(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
  });
}

export async function getPublicCategories(): Promise<PublicCategory[]> {
  return fetchJson<PublicCategory[]>("/api/public/categories");
}

export type ProductListParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  fileType?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "best_selling";
};

export async function getPublicProducts(params: ProductListParams = {}): Promise<PaginatedProducts> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.search) sp.set("search", params.search);
  if (params.category) sp.set("category", params.category);
  if (params.minPrice !== undefined) sp.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) sp.set("maxPrice", String(params.maxPrice));
  if (params.minRating !== undefined) sp.set("minRating", String(params.minRating));
  if (params.fileType) sp.set("fileType", params.fileType);
  if (params.sort) sp.set("sort", params.sort);
  const qs = sp.toString();
  return fetchJson<PaginatedProducts>(`/api/products${qs ? `?${qs}` : ""}`);
}

export async function getFeaturedCreators(limit = 4): Promise<PublicCreator[]> {
  const sp = new URLSearchParams({ limit: String(limit) });
  return fetchJson<PublicCreator[]>(`/api/public/creators?${sp.toString()}`);
}

export async function getHomepageReviews(params: { page?: number; limit?: number } = {}): Promise<PaginatedReviews> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJson<PaginatedReviews>(`/api/public/reviews${qs ? `?${qs}` : ""}`);
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export type AiRecommendation = {
  productId: string;
  reason: string;
  product: {
    id: string;
    name: string;
    shortDescription: string;
    price: number;
    categoryName: string | null;
  };
};

export type AiRecommendationsResponse = {
  query: string;
  recommendations: AiRecommendation[];
  note: string | null;
};

export async function getAiRecommendations(query: string, limit = 4): Promise<AiRecommendationsResponse> {
  const res = await fetch(`${API_BASE_URL}/api/ai/recommendations`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ query, limit }),
    cache: "no-store",
  });
  let payload: unknown = null;
  try { payload = await res.json(); } catch { payload = null; }
  if (!res.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload && typeof (payload as { message?: unknown }).message === "string"
        ? ((payload as { message: string }).message)
        : `Request failed (${res.status}).`;
    throw new ApiError(message, res.status);
  }
  return (payload as ApiEnvelope<AiRecommendationsResponse>).data;
}

export type AiChatMessage = { role: 'user' | 'assistant'; content: string; createdAt?: string | null };
export type AiConversationSummary = { id: string; title: string; lastMessageAt: string | null; createdAt: string | null; updatedAt: string | null };
export type AiConversationDetail = AiConversationSummary & { messages: AiChatMessage[] };
export type AiChatResponse = { conversation: { id: string; title: string; lastMessageAt: string | null }; message: { role: 'assistant'; content: string } };

export async function aiChat(message: string, conversationId?: string): Promise<AiChatResponse> {
  return fetchJsonAuth<AiChatResponse>('/api/ai/chat', { method: 'POST', body: JSON.stringify(conversationId ? { message, conversationId } : { message }) });
}
export async function listAiConversations(): Promise<AiConversationSummary[]> {
  return fetchJsonAuth<AiConversationSummary[]>('/api/ai/chat/conversations');
}
export async function getAiConversation(conversationId: string): Promise<AiConversationDetail> {
  return fetchJsonAuth<AiConversationDetail>(`/api/ai/chat/conversations/${encodeURIComponent(conversationId)}`);
}
export async function renameAiConversation(conversationId: string, title: string): Promise<AiConversationSummary> {
  return fetchJsonAuth<AiConversationSummary>(`/api/ai/chat/conversations/${encodeURIComponent(conversationId)}`, { method: 'PATCH', body: JSON.stringify({ title }) });
}
export async function deleteAiConversation(conversationId: string): Promise<{ id: string; deleted: boolean }> {
  return fetchJsonAuth<{ id: string; deleted: boolean }>(`/api/ai/chat/conversations/${encodeURIComponent(conversationId)}`, { method: 'DELETE' });
}


export type NotificationEntityType =
  | "ORDER"
  | "PRODUCT"
  | "REVIEW"
  | "SELLER_VERIFICATION"
  | "SELLER_APPLICATION"
  | "USER"
  | "REFUND"
  | "SYSTEM";

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  productId: string | null;
  productName: string | null;
  entityType?: NotificationEntityType | string | null;
  entityId?: string | null;
  actionUrl?: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string | null;
};

export type PaginatedNotifications = {
  items: AppNotification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export async function getMyNotifications(params: { page?: number; limit?: number } = {}): Promise<PaginatedNotifications> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJsonAuth<PaginatedNotifications>(`/api/notifications${qs ? `?${qs}` : ""}`);
}

export async function getUnreadNotificationCount(): Promise<{ unreadCount: number }> {
  return fetchJsonAuth<{ unreadCount: number }>("/api/notifications/unread-count");
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  return fetchJsonAuth<AppNotification>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
}

export async function markAllNotificationsRead(): Promise<{ modifiedCount: number }> {
  return fetchJsonAuth<{ modifiedCount: number }>("/api/notifications/read-all", { method: "PATCH" });
}

export async function deleteNotification(id: string): Promise<{ id: string; deleted: boolean }> {
  return fetchJsonAuth<{ id: string; deleted: boolean }>(`/api/notifications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// Refunds
// ---------------------------------------------------------------------------

export type RefundStatus = "PENDING" | "APPROVED" | "REJECTED" | "PROCESSED";

export type RefundRequest = {
  id: string;
  orderId: string;
  buyerId: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason: string;
  status: RefundStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  processedBy: string | null;
  processedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminRefundRequest = RefundRequest & {
  buyer: { id: string; name: string; email: string } | null;
};

export type PaginatedRefunds<T = RefundRequest> = {
  refunds: T[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

export async function createRefundRequest(input: { orderId: string; reason: string }): Promise<RefundRequest> {
  return fetchJsonAuth<RefundRequest>("/api/refunds", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getMyRefunds(params: { page?: number; limit?: number } = {}): Promise<PaginatedRefunds<RefundRequest>> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJsonAuth<PaginatedRefunds<RefundRequest>>(`/api/refunds/me${qs ? `?${qs}` : ""}`);
}

export async function getAdminRefunds(
  params: { status?: RefundStatus | ""; page?: number; limit?: number } = {},
): Promise<PaginatedRefunds<AdminRefundRequest>> {
  const sp = new URLSearchParams();
  if (params.status) sp.set("status", params.status);
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return fetchJsonAuth<PaginatedRefunds<AdminRefundRequest>>(`/api/admin/refunds${qs ? `?${qs}` : ""}`);
}

export async function approveRefund(id: string): Promise<AdminRefundRequest> {
  return fetchJsonAuth<AdminRefundRequest>(`/api/admin/refunds/${encodeURIComponent(id)}/approve`, {
    method: "PATCH",
  });
}

export async function rejectRefund(id: string, reason: string): Promise<AdminRefundRequest> {
  return fetchJsonAuth<AdminRefundRequest>(`/api/admin/refunds/${encodeURIComponent(id)}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export async function processRefund(id: string): Promise<AdminRefundRequest> {
  return fetchJsonAuth<AdminRefundRequest>(`/api/admin/refunds/${encodeURIComponent(id)}/process`, {
    method: "PATCH",
  });
}
