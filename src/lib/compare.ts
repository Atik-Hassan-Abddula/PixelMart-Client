export type CompareItem = {
  productId: string;
  addedAt: string;
};

export const COMPARE_STORAGE_KEY = "pixelmart_compare_v1";
export const COMPARE_UPDATED_EVENT = "pixelmart:compare-updated";
export const MAX_COMPARE_ITEMS = 3;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeItem(value: unknown): CompareItem | null {
  if (!isRecord(value)) return null;
  const productId = typeof value.productId === "string" ? value.productId.trim() : "";
  if (!productId) return null;
  const addedAt =
    typeof value.addedAt === "string" && !Number.isNaN(new Date(value.addedAt).getTime())
      ? value.addedAt
      : new Date().toISOString();
  return { productId, addedAt };
}

export function readCompare(): CompareItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const items: CompareItem[] = [];
    for (const entry of parsed) {
      const item = sanitizeItem(entry);
      if (!item || seen.has(item.productId)) continue;
      seen.add(item.productId);
      items.push(item);
    }
    return items.slice(0, MAX_COMPARE_ITEMS);
  } catch {
    return [];
  }
}

export function writeCompare(items: CompareItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_COMPARE_ITEMS)));
  window.dispatchEvent(new Event(COMPARE_UPDATED_EVENT));
}

export function addCompareItem(productId: string): { items: CompareItem[]; added: boolean; reason?: "duplicate" | "limit" | "invalid" } {
  const id = String(productId || "").trim();
  if (!id) return { items: readCompare(), added: false, reason: "invalid" };
  const items = readCompare();
  if (items.some((i) => i.productId === id)) return { items, added: false, reason: "duplicate" };
  if (items.length >= MAX_COMPARE_ITEMS) return { items, added: false, reason: "limit" };
  const next = [...items, { productId: id, addedAt: new Date().toISOString() }];
  writeCompare(next);
  return { items: next, added: true };
}

export function removeCompareItem(productId: string): CompareItem[] {
  const next = readCompare().filter((i) => i.productId !== productId);
  writeCompare(next);
  return next;
}

export function clearCompare(): void {
  writeCompare([]);
}
