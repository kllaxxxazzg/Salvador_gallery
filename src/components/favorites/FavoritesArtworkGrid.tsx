"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useLikes } from "@/hooks/useLikes";
import { useCart } from "@/hooks/useCart";
import { mockArtworks, type ArtworkItem } from "@/lib/mockArtworks";

type FavoritesArtworkGridProps = {
  compact?: boolean;
  showBuyButton?: boolean;
};

export default function FavoritesArtworkGrid({
  compact = false,
  showBuyButton = false,
}: FavoritesArtworkGridProps) {
  const { data: session } = useSession();
  const { liked, toggle, loading } = useLikes();
  const { addToCart, cartIds } = useCart();
  const [dbArtworks, setDbArtworks] = useState<ArtworkItem[]>([]);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch("/api/artworks")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) setDbArtworks(data);
      })
      .catch(() => {});
  }, [session]);

  const allArtworks: ArtworkItem[] = dbArtworks.length
    ? [...mockArtworks.filter((m) => !dbArtworks.find((d) => d.id === m.id)), ...dbArtworks]
    : mockArtworks;

  const items = allArtworks.filter((a) => liked.has(a.id));

  if (loading) {
    return (
      <div
        className={
          compact
            ? "grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6"
            : "grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-10"
        }
      >
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div
              className="bg-[#3D1A0A]/10 aspect-[3/4]"
              style={{ borderRadius: "50% 50% 0 0 / 30% 30% 0 0" }}
            />
            <div className="mt-2 h-3 bg-[#3D1A0A]/10 rounded w-3/4 mx-auto" />
            <div className="mt-1.5 h-2.5 bg-[#3D1A0A]/10 rounded w-1/2 mx-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`text-center text-[#7D4C2C] ${compact ? "py-10" : "py-24"}`}>
        <Heart
          size={compact ? 32 : 48}
          className="mx-auto mb-3 opacity-30"
          strokeWidth={1}
        />
        <p className={compact ? "text-base" : "text-xl"}>Избранное пусто</p>
        <p className={`opacity-70 mt-1 ${compact ? "text-xs" : "text-sm"}`}>
          Нажимайте ♡ на работах, чтобы сохранить
        </p>
        <Link
          href="/gallery"
          className={`inline-block mt-5 bg-[#391F12] text-[#E9C892] hover:bg-[#7D4C2C] transition-colors ${
            compact ? "px-5 py-2 text-xs" : "px-8 py-3 text-sm tracking-widest"
          }`}
        >
          В галерею
        </Link>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6"
          : "grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-10"
      }
    >
      {items.map((art) => (
        <div key={art.id} className="group flex flex-col">
          <div className="relative">
            <Link href={`/gallery/${art.id}`}>
              <div
                className="relative overflow-hidden"
                style={{ borderRadius: "50% 50% 0 0 / 30% 30% 0 0" }}
              >
                <div className="aspect-[3/4] relative">
                  <Image src={art.image} alt={art.title} fill className="object-cover" />
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => void toggle(art.id)}
              className={`absolute rounded-full bg-[#E9C892]/90 flex items-center justify-center hover:bg-[#E9C892] transition-colors shadow ${
                compact ? "top-2 right-2 w-6 h-6" : "top-3 right-3 w-8 h-8"
              }`}
              title="Убрать из понравившихся"
            >
              <Heart
                size={compact ? 12 : 14}
                className="fill-[#3D1A0A] text-[#3D1A0A]"
              />
            </button>
          </div>
          <div className={`text-center ${compact ? "mt-2" : "mt-3"}`}>
            <p
              className={`text-[#3D1A0A] font-medium truncate ${
                compact ? "text-xs" : "text-sm"
              }`}
            >
              {art.title}
            </p>
            <p
              className={`text-[#3D1A0A]/50 truncate ${
                compact ? "text-[10px] mt-0.5" : "text-xs"
              }`}
            >
              {art.artistName}
            </p>
            <p className={`text-[#7A7830] ${compact ? "text-xs mt-0.5" : "text-sm mt-1"}`}>
              {art.price.toLocaleString("ru")} ₽
            </p>
            <div
              className={`flex items-center justify-center gap-1.5 ${
                compact ? "mt-2" : "mt-3"
              }`}
            >
              {showBuyButton ? (
                cartIds.has(art.id) ? (
                  <Link
                    href="/cart"
                    className={`bg-[#3D1A0A] text-[#E9C892] tracking-wider hover:bg-[#7D4C2C] transition-colors ${
                      compact ? "px-3 py-1 text-[10px]" : "px-5 py-1.5 text-xs"
                    }`}
                  >
                    В корзине
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void addToCart(art.id)}
                    className={`bg-[#7A7830] text-[#E9C892] tracking-wider hover:bg-[#5A5820] transition-colors ${
                      compact ? "px-3 py-1 text-[10px]" : "px-5 py-1.5 text-xs"
                    }`}
                  >
                    Купить
                  </button>
                )
              ) : (
                <Link
                  href={`/gallery/${art.id}`}
                  className={`inline-block bg-[#7A7830] text-[#E9C892] tracking-wider hover:bg-[#5A5820] transition-colors ${
                    compact ? "px-3 py-1 text-[10px]" : "px-5 py-1.5 text-xs"
                  }`}
                >
                  Смотреть
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
