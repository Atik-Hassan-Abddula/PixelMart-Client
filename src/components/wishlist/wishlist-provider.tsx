"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  readWishlist,
  removeWishlistItem,
  toggleWishlistItem,
  WISHLIST_STORAGE_KEY,
  WISHLIST_UPDATED_EVENT,
  type WishlistItem,
} from "@/lib/wishlist";

type WishlistInput = Omit<WishlistItem, "savedAt">;

type WishlistContextValue = {
  items: WishlistItem[];
  count: number;
  isReady: boolean;
  isSaved: (productId: string) => boolean;
  toggleItem: (item: WishlistInput) => { saved: boolean };
  removeItem: (productId: string) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const sync = () => { setItems(readWishlist()); setIsReady(true); };
    const timer = window.setTimeout(sync, 0);
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === WISHLIST_STORAGE_KEY) sync(); };
    const onUpdated = () => sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener(WISHLIST_UPDATED_EVENT, onUpdated);
    return () => { window.clearTimeout(timer); window.removeEventListener("storage", onStorage); window.removeEventListener(WISHLIST_UPDATED_EVENT, onUpdated); };
  }, []);

  const isSaved = useCallback((productId: string) => items.some((i) => i.productId === productId), [items]);
  const toggleItem = useCallback((item: WishlistInput) => {
    const result = toggleWishlistItem(item);
    setItems(result.items);
    setIsReady(true);
    return { saved: result.saved };
  }, []);
  const removeItem = useCallback((productId: string) => { setItems(removeWishlistItem(productId)); }, []);

  const value = useMemo(() => ({ items, count: items.length, isReady, isSaved, toggleItem, removeItem }), [items, isReady, isSaved, toggleItem, removeItem]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
