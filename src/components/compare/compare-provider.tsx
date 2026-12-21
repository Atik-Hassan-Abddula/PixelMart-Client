"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addCompareItem,
  clearCompare as clearCompareStorage,
  COMPARE_STORAGE_KEY,
  COMPARE_UPDATED_EVENT,
  readCompare,
  removeCompareItem,
  type CompareItem,
} from "@/lib/compare";

type CompareContextValue = {
  items: CompareItem[];
  count: number;
  isReady: boolean;
  has: (productId: string) => boolean;
  addItem: (productId: string) => { added: boolean; reason?: "duplicate" | "limit" | "invalid" };
  removeItem: (productId: string) => void;
  clear: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readCompare());
      setIsReady(true);
    };
    const timer = window.setTimeout(sync, 0);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === COMPARE_STORAGE_KEY) sync();
    };
    const onUpdated = () => sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener(COMPARE_UPDATED_EVENT, onUpdated);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(COMPARE_UPDATED_EVENT, onUpdated);
    };
  }, []);

  const has = useCallback((productId: string) => items.some((i) => i.productId === productId), [items]);

  const addItem = useCallback((productId: string) => {
    const result = addCompareItem(productId);
    setItems(result.items);
    setIsReady(true);
    return { added: result.added, ...(result.reason ? { reason: result.reason } : {}) };
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(removeCompareItem(productId));
  }, []);

  const clear = useCallback(() => {
    clearCompareStorage();
    setItems([]);
  }, []);

  const value = useMemo(
    () => ({ items, count: items.length, isReady, has, addItem, removeItem, clear }),
    [items, isReady, has, addItem, removeItem, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within a CompareProvider");
  return ctx;
}
