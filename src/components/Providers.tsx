"use client";

import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/components/CartProvider";
import { QuickViewProvider } from "@/components/QuickViewProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <CartProvider>
        <QuickViewProvider>{children}</QuickViewProvider>
      </CartProvider>
    </SessionProvider>
  );
}
