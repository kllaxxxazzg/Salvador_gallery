"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";
import UserAvatar from "@/components/account/UserAvatar";

type Author = {
  id: string;
  name: string | null;
  image: string | null;
  bio: string | null;
  artworksCount: number;
};

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/authors")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAuthors(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <HeroBrandHead scriptLetter="А" serifRest="вторы" titleClassName="bottom-[35%] left-[18%]" />

      <div className="bg-[#3D1A0A] text-[#E9C892] text-center py-4">
        <p
          className="text-xl md:text-3xl font-semibold tracking-[0.15em] uppercase"
          style={{ fontFamily: "'Farabee', Georgia, serif" }}
        >
          художники галереи
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-16">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-10">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col items-center animate-pulse">
                <div className="w-28 h-28 rounded-full bg-[#3D1A0A]/10" />
                <div className="h-4 bg-[#3D1A0A]/10 rounded w-24 mt-4" />
              </div>
            ))}
          </div>
        ) : authors.length === 0 ? (
          <p className="text-center text-[#3D1A0A]/50 py-16">Авторы пока не добавлены</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-12">
            {authors.map((author) => (
              <Link
                key={author.id}
                href={`/authors/${author.id}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="rounded-full border-2 border-[#3D1A0A]/20 group-hover:border-[#3D1A0A]/50 transition-colors p-1">
                  <UserAvatar
                    src={author.image}
                    name={author.name}
                    size={112}
                    className="border-2 border-[#E9C892]"
                  />
                </div>
                <p
                  className="mt-4 text-[#3D1A0A] text-lg font-medium group-hover:text-[#7D4C2C] transition-colors line-clamp-2"
                  style={{ fontFamily: "'Farabee', Georgia, serif" }}
                >
                  {author.name ?? "Художник"}
                </p>
                <p className="text-[#3D1A0A]/50 text-sm mt-1">
                  {author.artworksCount}{" "}
                  {author.artworksCount === 1
                    ? "работа"
                    : author.artworksCount >= 2 && author.artworksCount <= 4
                      ? "работы"
                      : "работ"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
