"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addCartItem,
  CART_STORAGE_KEY,
  CART_UPDATED_EVENT,
  clearCart as clearCartStorage,
  readCart,
  removeCartItem as removeCartItemStorage,
  updateCartItemQuantity,
  type CartItemSnapshot,
} from "@/lib/cart";

type AddCartInput = Omit<CartItemSnapshot, "addedAt" | "quantity"> & { quantity?: number };

type CartContextValue = {
  items: CartItemSnapshot[];
  count: number;
  isReady: boolean;
  addItem: (item: AddCartInput) => { added: boolean; reason?: "max_quantity" | "limit" };
  updateQuantity: (productId: string, quantity: number) => { updated: boolean; reason?: "not_found" | "invalid" | "max_quantity" };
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

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const result = updateCartItemQuantity(productId, quantity);
    setItems(result.items);
    setIsReady(true);
    return { updated: result.updated, ...(result.reason ? { reason: result.reason } : {}) };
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
      count: items.reduce((sum, i) => sum + (i.quantity || 1), 0),
      isReady,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refresh,
    }),
    [items, isReady, addItem, updateQuantity, removeItem, clearCart, refresh],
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
