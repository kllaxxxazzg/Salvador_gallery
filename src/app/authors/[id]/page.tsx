"use client";

import { useEffect, useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import UserAvatar from "@/components/account/UserAvatar";
import { DEFAULT_AUTHOR_BIO } from "@/lib/authors";

type Artwork = {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  available: number;
  medium: string | null;
};

type AuthorDetail = {
  id: string;
  name: string | null;
  image: string | null;
  bio: string | null;
  artworks: Artwork[];
};

export default function AuthorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [author, setAuthor] = useState<AuthorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/authors/${id}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFoundState(true);
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (data?.id) setAuthor(data);
      })
      .catch(() => setNotFoundState(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (!loading && notFoundState) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-24 text-center">
        <p className="text-[#3D1A0A] text-xl mb-6" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
          Автор не найден
        </p>
        <Link href="/authors" className="text-[#7D4C2C] hover:underline">
          ← Все авторы
        </Link>
      </div>
    );
  }

  if (loading || !author) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-24 text-center text-[#3D1A0A]/40">
        Загрузка...
      </div>
    );
  }

  const worksCount = author.artworks.length;
  const worksLabel =
    worksCount === 1 ? "1 работа" : worksCount >= 2 && worksCount <= 4 ? `${worksCount} работы` : `${worksCount} работ`;

  return (
    <div>
      <div className="relative">
        <div className="max-w-5xl mx-auto px-8 pt-8 relative z-10">
          <div className="flex justify-end pr-[12%] sm:pr-[18%] md:pr-[22%] -mb-[4.5rem]">
            <UserAvatar
              src={author.image}
              name={author.name}
              size={168}
              className="!bg-[#E9C892] border-[5px] border-[#E9C892] shadow-md ring-1 ring-[#3D1A0A]/10"
            />
          </div>
        </div>

        <div className="bg-[#3D1A0A] pt-20 pb-10 px-8">
          <div className="max-w-5xl mx-auto">
            <h1
              className="text-[#E9C892] text-3xl md:text-4xl mb-2"
              style={{ fontFamily: "'Farabee', Georgia, serif" }}
            >
              {author.name ?? "Художник"}
            </h1>
            <p className="text-[#E9C892]/65 text-sm leading-relaxed max-w-xl">
              {author.bio?.trim() || DEFAULT_AUTHOR_BIO}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2
            className="text-2xl text-[#3D1A0A]"
            style={{ fontFamily: "'Farabee', Georgia, serif" }}
          >
            Работы художника
          </h2>
          <span className="text-[#3D1A0A]/50 text-sm">{worksLabel}</span>
        </div>

        {author.artworks.length === 0 ? (
          <p className="text-[#3D1A0A]/50 text-center py-12">Работ пока нет</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-10">
            {author.artworks.map((art) => (
              <div key={art.id} className="group flex flex-col">
                <Link
                  href={`/gallery/${art.id}`}
                  className="block relative overflow-hidden"
                  style={{ borderRadius: "50% 50% 0 0 / 30% 30% 0 0" }}
                >
                  <div className="aspect-[3/4] relative">
                    <Image src={art.image} alt={art.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                </Link>
                <div className="mt-0 text-center bg-[#927C30] px-2 py-2">
                  <p className="text-[#E9C892] text-sm font-medium truncate mt-3">{art.title}</p>
                  {art.medium && (
                    <p className="text-[#E9C892]/70 text-xs mt-1 truncate">{art.medium}</p>
                  )}
                  <p className="text-[#E9C892]/80 text-xs font-medium mt-2 mb-3">
                    {art.price.toLocaleString("ru")} ₽
                  </p>
                </div>
                <div className="mt-2 flex justify-center" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
                  <Link
                    href={`/gallery/${art.id}`}
                    className="px-5 py-1.5 bg-[#927C30] text-[#E9C892] text-xs tracking-wider hover:bg-[#5A5820] transition-colors"
                  >
                    Смотреть
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            href="/authors"
            className="text-[#3D1A0A]/60 hover:text-[#3D1A0A] text-sm tracking-widest transition-colors"
            style={{ fontFamily: "'Farabee', Georgia, serif" }}
          >
            ← Все авторы
          </Link>
        </div>
      </div>
    </div>
  );
}
