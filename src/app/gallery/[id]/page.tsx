"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useLikes } from "@/hooks/useLikes";
import { useCart } from "@/hooks/useCart";
import { useRouter } from "next/navigation";
import { mockArtworks } from "@/lib/mockArtworks";

type ArtworkDetail = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  image: string;
  category: string;
  style: string | null;
  medium: string | null;
  size: string | null;
  year: number | null;
  available: boolean;
  views: number;
  artistName: string | null;
  artistImage: string | null;
  artistBio: string | null;
  artistId: string;
  likesCount: number;
};

const getMockArtwork = (id: string): ArtworkDetail => {
  const mock = mockArtworks.find((a) => a.id === id);
  return {
    id,
    title: mock?.title ?? "Без названия",
    description: null,
    price: mock?.price ?? 0,
    image: mock?.image ?? "/images/arch-about.jpg",
    category: mock?.category ?? "",
    style: null,
    medium: null,
    size: null,
    year: null,
    available: mock?.available ?? true,
    views: 0,
    artistName: mock?.artistName ?? null,
    artistImage: null,
    artistBio: null,
    artistId: mock?.artistId ?? "",
    likesCount: 0,
  };
};

export default function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const router = useRouter();
  const [artwork, setArtwork] = useState<ArtworkDetail>(getMockArtwork(id));
  const [cartMsg, setCartMsg] = useState("");
  const { liked, toggle } = useLikes();
  const { cartIds, addToCart } = useCart();

  useEffect(() => {
    fetch(`/api/artworks/${id}`)
      .then((r) => r.json())
      .then((data) => { if (data.id) setArtwork(data); })
      .catch(() => {});
  }, [id]);

  const handleLike = () => {
    if (!session) { window.location.href = "/auth/login"; return; }
    toggle(id);
  };

  const handleCart = async () => {
    if (!session) { window.location.href = "/auth/login"; return; }
    if (cartIds.has(id)) { router.push("/cart"); return; }
    const { added } = await addToCart(id);
    if (added) {
      setCartMsg("Добавлено в корзину!");
      setTimeout(() => setCartMsg(""), 3000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-8 py-12">
      <div className="grid md:grid-cols-2 gap-10 items-start">

        <div className="flex justify-center md:justify-start">
          <div
            className="relative overflow-hidden border-2 border-[#3D1A0A] w-full max-w-[420px]"
            style={{
              borderRadius: "50% 50% 0 0 / 28% 28% 0 0",
              aspectRatio: "3/4",
            }}
          >
            <Image
              src={artwork.image}
              alt={artwork.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">

          <div className="bg-[#7A7830] rounded-xl px-7 py-5">
            <h1
              className="text-[#E9C892] text-2xl md:text-3xl leading-snug"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 400 }}
            >
              {artwork.title}
            </h1>
          </div>

          <div className="bg-[#7A7830] rounded-xl px-7 py-5 flex flex-col gap-3">
            {artwork.description && (
              <p className="text-[#E9C892]/80 text-sm leading-relaxed">{artwork.description}</p>
            )}
            <div className="grid grid-cols-2 gap-2 mt-1">
              {artwork.medium && (
                <div>
                  <p className="text-[#E9C892]/50 text-xs">Техника</p>
                  <p className="text-[#E9C892] text-sm">{artwork.medium}</p>
                </div>
              )}
              {artwork.size && (
                <div>
                  <p className="text-[#E9C892]/50 text-xs">Размер</p>
                  <p className="text-[#E9C892] text-sm">{artwork.size}</p>
                </div>
              )}
              {artwork.style && (
                <div>
                  <p className="text-[#E9C892]/50 text-xs">Стиль</p>
                  <p className="text-[#E9C892] text-sm">{artwork.style}</p>
                </div>
              )}
              {artwork.year && (
                <div>
                  <p className="text-[#E9C892]/50 text-xs">Год</p>
                  <p className="text-[#E9C892] text-sm">{artwork.year}</p>
                </div>
              )}
            </div>
            <div className="mt-2 pt-3 border-t border-[#E9C892]/20">
              <p className="text-[#E9C892]/50 text-xs">Стоимость</p>
              <p className="text-[#E9C892] text-2xl font-semibold">{artwork.price.toLocaleString("ru")} ₽</p>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-1">
            <Link href={`/authors/${artwork.artistId}`} className="shrink-0">
              {artwork.artistImage ? (
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#3D1A0A]/30">
                  <Image
                    src={artwork.artistImage}
                    alt={artwork.artistName ?? ""}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#3D1A0A]/20 flex items-center justify-center border-2 border-[#3D1A0A]/30">
                  <span className="text-[#3D1A0A] text-lg">{artwork.artistName?.[0]}</span>
                </div>
              )}
            </Link>

            <button
              onClick={handleLike}
              className={`p-3 transition-all ${liked ? "text-[#3D1A0A]" : "text-[#3D1A0A]/50 hover:text-[#3D1A0A]"}`}
            >
              <Heart size={22} strokeWidth={1.5} className={liked.has(id) ? "fill-[#3D1A0A]" : ""}/>
            </button>

            <button
              onClick={handleCart}
              className={`flex-1 py-3 text-sm tracking-widest transition-colors rounded-lg ${
                cartIds.has(id)
                  ? "bg-[#3D1A0A] text-[#E9C892] hover:bg-[#7D4C2C]"
                  : "bg-[#7A7830] text-[#E9C892] hover:bg-[#5A5820]"
              }`}
            >
              {cartIds.has(id) ? "В корзине →" : "купить"}
            </button>
          </div>

          {cartMsg && <p className="text-[#7A7830] text-sm text-center">{cartMsg}</p>}
        </div>
      </div>
    </div>
  );
}
