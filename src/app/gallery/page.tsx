"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Heart } from "lucide-react";
import { useLikes } from "@/hooks/useLikes";
import { useCart } from "@/hooks/useCart";
import { mockArtworks, type ArtworkItem as Artwork } from "@/lib/mockArtworks";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";

const categories = ["all", "живопись", "графика", "скульптура", "цифровое", "фотография"];

export default function GalleryPage() {
  const [artworks, setArtworks] = useState<Artwork[]>(mockArtworks);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const { liked, toggle } = useLikes();
  const { addToCart, cartIds } = useCart();

  useEffect(() => {
    fetch(`/api/artworks?category=${activeCategory}&search=${search}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setArtworks(data);
      })
      .catch(() => {});
  }, [activeCategory, search]);

  const filtered = artworks.filter((a) => {
    const matchCat = activeCategory === "all" || a.category === activeCategory;
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
      (a.artistName ?? "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      <HeroBrandHead scriptLetter="Г" serifRest="алерея" titleClassName="bottom-[35%] left-[20%]" />

      <div className="bg-[#3D1A0A] text-[#E9C892] text-center py-4">
        <p className="text-xl md:text-3xl font-semibold tracking-[0.15em] uppercase"
          style={{ fontFamily: "'Farabee', Georgia, serif"}}>
          из любой точки мира
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-8"
      style={{ fontFamily: "'Farabee', Georgia, serif"}}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-10">
          <div className="relative w-full sm:w-80">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#3D1A0A]/50"/>
            <input
              type="text"
              placeholder="Поиск по названию или художнику..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-transparent border border-[#3D1A0A]/30 text-[#3D1A0A] text-sm placeholder:text-[#3D1A0A]/40 focus:outline-none focus:border-[#3D1A0A]/70"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 text-xs tracking-wider transition-all ${
                  activeCategory === cat
                    ? "bg-[#3D1A0A] text-[#E9C892]"
                    : "border border-[#3D1A0A]/30 text-[#3D1A0A]/70 hover:border-[#3D1A0A]/60"
                }`}
              >
                {cat === "all" ? "все" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">
          {filtered.map((art) => (
            <div key={art.id} className="group flex flex-col">
              <Link
                href={`/gallery/${art.id}`}
                className="block relative overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D1A0A]/40 rounded-t-[inherit]"
                style={{ borderRadius: "50% 50% 0 0 / 30% 30% 0 0" }}
              >
                <div className="aspect-[3/4] relative">
                  <Image
                    src={art.image}
                    alt={art.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </Link>

              <div className="mt-0 text-center bg-[#927C30] px-2 py-2">
                <p className="text-[#E9C892] text-s font-medium truncate mt-4">{art.title}</p>
                <p className="text-[#E9C892]/80 text-xs font-medium mt-2 mb-4">
                  {art.price.toLocaleString("ru")} ₽
                </p>
              </div>

              <div className="mt-2 flex items-center justify-center gap-2 "
              style={{ fontFamily: "'Farabee', Georgia, serif"}}>
                {cartIds.has(art.id) ? (
                  <Link
                    href="/cart"
                    className="px-5 py-1.5 bg-[#3D1A0A] text-[#E9C892] text-xs tracking-wider hover:bg-[#7D4C2C] transition-colors"
                  >
                    В корзине
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void addToCart(art.id)}
                    className="px-5 py-1.5 bg-[#927C30] text-[#E9C892] text-xs tracking-wider hover:bg-[#5A5820] transition-colors"
                  >
                    Купить
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void toggle(art.id)}
                  className="p-1.5 text-[#3D1A0A]/40 hover:text-[#3D1A0A] transition-colors"
                  aria-label={liked.has(art.id) ? "Убрать из избранного" : "В избранное"}
                >
                  <Heart
                    size={15}
                    className={liked.has(art.id) ? "fill-[#3D1A0A] text-[#3D1A0A]" : ""}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-[#3D1A0A]/60">
            <p className="text-lg">Ничего не найдено</p>
            <p className="text-sm mt-2">Попробуйте изменить фильтры или поисковый запрос</p>
          </div>
        )}
      </div>
    </div>
  );
}
