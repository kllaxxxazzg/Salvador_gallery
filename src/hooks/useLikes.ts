"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";


export function useLikes() {
  const { data: session, status } = useSession();
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;

    if (session?.user?.id) {
      fetch("/api/favorites/ids")
        .then((r) => r.json())
        .then((ids: string[]) => {
          if (Array.isArray(ids)) setLiked(new Set(ids));
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLiked(new Set());
      setLoading(false);
    }
  }, [session, status]);

  const toggle = useCallback(
    async (artworkId: string) => {
      if (!session?.user?.id) {
        window.location.href = "/auth/login";
        return;
      }

      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artworkId }),
      });
      const data = await res.json();
      setLiked((prev) => {
        const next = new Set(prev);
        data.liked ? next.add(artworkId) : next.delete(artworkId);
        return next;
      });
    },
    [session]
  );

  return { liked, toggle, loading, isLoggedIn: !!session?.user?.id };
}
