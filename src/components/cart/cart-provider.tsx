"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addCartItem,
  CART_STORAGE_KEY,
  CART_UPDATED_EVENT,
  clearCart as clearCartStorage,
  readCart,
  removeCartItem as removeCartItemStorage,
  type CartItemSnapshot,
} from "@/lib/cart";

type AddCartInput = Omit<CartItemSnapshot, "addedAt">;

type CartContextValue = {
  items: CartItemSnapshot[];
  count: number;
  isReady: boolean;
  addItem: (item: AddCartInput) => { added: boolean; reason?: "duplicate" | "limit" };
  removeItem: (productId: string) => void;
  clearCart: () => void;
  refresh: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemSnapshot[]>([]);
  const [isReady, setIsReady] = useState(false);

  const refresh = useCallback(() => {
    setItems(readCart());
    setIsReady(true);
  }, []);

  useEffect(() => {
    const sync = () => {
      setItems(readCart());
      setIsReady(true);
    };
    const timer = window.setTimeout(sync, 0);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === CART_STORAGE_KEY) sync();
    };
    const onUpdated = () => sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener(CART_UPDATED_EVENT, onUpdated);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CART_UPDATED_EVENT, onUpdated);
    };
  }, []);

  const addItem = useCallback((item: AddCartInput) => {
    const result = addCartItem(item);
    setItems(result.items);
    setIsReady(true);
    return { added: result.added, ...(result.reason ? { reason: result.reason } : {}) };
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(removeCartItemStorage(productId));
  }, []);

  const clearCart = useCallback(() => {
    clearCartStorage();
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.length,
      isReady,
      addItem,
      removeItem,
      clearCart,
      refresh,
    }),
    [items, isReady, addItem, removeItem, clearCart, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
