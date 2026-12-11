"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItemState {
  variantId: string;
  productId: string;
  productName: string;
  slug: string;
  variantName: string;
  priceUsd: number;
  imageUrl: string;
  quantity: number;
  maxStock?: number;
}

interface CartContextValue {
  items: CartItemState[];
  totalCount: number;
  subtotalUsd: number;
  addItem: (item: Omit<CartItemState, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "mace_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemState[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItemState[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignorar errores de localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignorar
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<CartItemState, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      const cap = Math.min(20, item.maxStock ?? existing?.maxStock ?? 20);
      if (cap <= 0) return prev;
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? {
                ...i,
                maxStock: item.maxStock ?? i.maxStock,
                quantity: Math.min(cap, i.quantity + quantity),
              }
            : i
        );
      }
      return [...prev, { ...item, quantity: Math.min(cap, quantity) }];
    });
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.variantId !== variantId) return i;
        const cap = Math.min(20, i.maxStock ?? 20);
        return { ...i, quantity: Math.min(cap, quantity) };
      })
    );
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalUsd = items.reduce((acc, i) => acc + i.priceUsd * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotalUsd,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
