export type CartItemSnapshot = {
  productId: string;
  name: string;
  shortDescription: string;
  categoryName: string | null;
  sellerName: string | null;
  regularPrice: number;
  discountPrice: number | null;
  effectivePrice: number;
  thumbnailAvailable: boolean;
  fileType: string;
  addedAt: string;
};

export const CART_STORAGE_KEY = "pixelmart_cart_v1";
export const CART_UPDATED_EVENT = "pixelmart:cart-updated";
export const MAX_CART_ITEMS = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function sanitizeItem(value: unknown): CartItemSnapshot | null {
  if (!isRecord(value)) return null;
  const productId = typeof value.productId === "string" ? value.productId : null;
  const name = typeof value.name === "string" ? value.name : null;
  if (!productId || !name) return null;

  const regularPrice = toFiniteNumber(value.regularPrice);
  const effectivePrice = toFiniteNumber(value.effectivePrice);
  if (regularPrice === null || effectivePrice === null) return null;

  const discount = toFiniteNumber(value.discountPrice);
  const addedAt =
    typeof value.addedAt === "string" && !Number.isNaN(new Date(value.addedAt).getTime())
      ? value.addedAt
      : new Date().toISOString();

  return {
    productId,
    name,
    shortDescription: typeof value.shortDescription === "string" ? value.shortDescription : "",
    categoryName: typeof value.categoryName === "string" ? value.categoryName : null,
    sellerName: typeof value.sellerName === "string" ? value.sellerName : null,
    regularPrice,
    discountPrice: discount !== null && discount > 0 ? discount : null,
    effectivePrice,
    thumbnailAvailable: value.thumbnailAvailable === true,
    fileType: typeof value.fileType === "string" ? value.fileType : "application/octet-stream",
    addedAt,
  };
}

export function readCart(): CartItemSnapshot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const items: CartItemSnapshot[] = [];
    for (const entry of parsed) {
      const item = sanitizeItem(entry);
      if (!item || seen.has(item.productId)) continue;
      seen.add(item.productId);
      items.push(item);
    }
    return items.slice(0, MAX_CART_ITEMS);
  } catch {
    return [];
  }
}

export function writeCart(items: CartItemSnapshot[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_CART_ITEMS)));
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

export function addCartItem(item: Omit<CartItemSnapshot, "addedAt">): { items: CartItemSnapshot[]; added: boolean; reason?: "duplicate" | "limit" } {
  const items = readCart();
  if (items.some((i) => i.productId === item.productId)) {
    return { items, added: false, reason: "duplicate" };
  }
  if (items.length >= MAX_CART_ITEMS) {
    return { items, added: false, reason: "limit" };
  }
  const next = [...items, { ...item, addedAt: new Date().toISOString() }];
  writeCart(next);
  return { items: next, added: true };
}

export function removeCartItem(productId: string): CartItemSnapshot[] {
  const next = readCart().filter((i) => i.productId !== productId);
  writeCart(next);
  return next;
}

export function clearCart(): void {
  writeCart([]);
}

export function getCartCount(): number {
  return readCart().length;
}
