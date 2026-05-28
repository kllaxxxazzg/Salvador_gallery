"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

export function useCart() {
  const { data: session, status } = useSession();
  const [cartIds, setCartIds] = useState<Set<string>>(new Set());
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCart = useCallback(async () => {
    if (status === "loading") return;
    if (!session?.user?.id) {
      setCartIds(new Set());
      setCartCount(0);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (Array.isArray(data)) {
        const ids = new Set(data.map((item: { artworkId: string }) => item.artworkId));
        setCartIds(ids);
        setCartCount(ids.size);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [session, status]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (artworkId: string): Promise<{ added: boolean }> => {
      if (!session?.user?.id) {
        window.location.href = "/auth/login";
        return { added: false };
      }
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artworkId }),
      });
      const data = await res.json();
      if (data.added) {
        setCartIds((prev) => new Set([...prev, artworkId]));
        setCartCount((prev) => prev + 1);
      }
      return { added: !!data.added };
    },
    [session]
  );

  const removeFromCart = useCallback(
    async (artworkId: string) => {
      if (!session?.user?.id) return;
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artworkId }),
      });
      setCartIds((prev) => {
        const next = new Set(prev);
        next.delete(artworkId);
        return next;
      });
      setCartCount((prev) => Math.max(0, prev - 1));
    },
    [session]
  );

  return { cartIds, cartCount, loading, addToCart, removeFromCart, reload: loadCart };
}
