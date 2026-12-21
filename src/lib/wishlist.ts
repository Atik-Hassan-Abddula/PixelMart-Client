export type WishlistItem = {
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
  savedAt: string;
};

export const WISHLIST_STORAGE_KEY = "pixelmart_wishlist_v1";
export const WISHLIST_UPDATED_EVENT = "pixelmart:wishlist-updated";
export const MAX_WISHLIST_ITEMS = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function toFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function sanitizeItem(value: unknown): WishlistItem | null {
  if (!isRecord(value)) return null;
  const productId = typeof value.productId === "string" ? value.productId : null;
  const name = typeof value.name === "string" ? value.name : null;
  if (!productId || !name) return null;
  const regularPrice = toFiniteNumber(value.regularPrice);
  const effectivePrice = toFiniteNumber(value.effectivePrice);
  if (regularPrice === null || effectivePrice === null) return null;
  const discount = toFiniteNumber(value.discountPrice);
  const savedAt = typeof value.savedAt === "string" && !Number.isNaN(new Date(value.savedAt).getTime())
    ? value.savedAt : new Date().toISOString();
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
    savedAt,
  };
}

export function readWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const items: WishlistItem[] = [];
    for (const entry of parsed) {
      const item = sanitizeItem(entry);
      if (!item || seen.has(item.productId)) continue;
      seen.add(item.productId);
      items.push(item);
    }
    return items.slice(0, MAX_WISHLIST_ITEMS);
  } catch {
    return [];
  }
}

export function writeWishlist(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_WISHLIST_ITEMS)));
  window.dispatchEvent(new Event(WISHLIST_UPDATED_EVENT));
}

export function toggleWishlistItem(item: Omit<WishlistItem, "savedAt">): { items: WishlistItem[]; saved: boolean } {
  const items = readWishlist();
  const exists = items.some((i) => i.productId === item.productId);
  if (exists) {
    const next = items.filter((i) => i.productId !== item.productId);
    writeWishlist(next);
    return { items: next, saved: false };
  }
  if (items.length >= MAX_WISHLIST_ITEMS) {
    return { items, saved: false };
  }
  const next = [{ ...item, savedAt: new Date().toISOString() }, ...items];
  writeWishlist(next);
  return { items: next, saved: true };
}

export function removeWishlistItem(productId: string): WishlistItem[] {
  const next = readWishlist().filter((i) => i.productId !== productId);
  writeWishlist(next);
  return next;
}

export function isWishlisted(productId: string): boolean {
  return readWishlist().some((i) => i.productId === productId);
}
