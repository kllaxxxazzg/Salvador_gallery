"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";
import { splitBlogExcerpt } from "@/components/blog/splitBlogExcerpt";

type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  image: string | null;
  dateFull: string;
};

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/blog?search=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setPosts(data);
        })
        .catch(() => setPosts([]))
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div>
      <HeroBrandHead scriptLetter="Б" serifRest="лог" titleClassName="bottom-[35%] left-[20%]" />

      <div
        className="w-full py-12"
        style={{ fontFamily: "'Farabee', Georgia, serif" }}
      >
        <header className="w-full max-w-6xl mx-auto px-6 sm:px-8 mb-12 sm:mb-14">
          <div className="relative w-full max-w-sm ml-auto mr-0 sm:mr-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#3D1A0A]/35"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
            />
          </div>
        </header>

        {/* Статьи — свой блок по центру страницы */}
        {loading ? (
          <p className="text-[#3D1A0A]/40 text-center py-16 px-6">Загрузка...</p>
        ) : posts.length === 0 ? (
          <p className="text-[#3D1A0A]/50 text-center py-16 px-6">
            {search ? "Ничего не найдено" : "Статей пока нет"}
          </p>
        ) : (
          <div className="w-full max-w-6xl mx-auto px-6 sm:px-8 space-y-14 sm:space-y-16">
            {posts.map((post) => {
              const { body, spoiler } = splitBlogExcerpt(post.excerpt);
              return (
                <article
                  key={post.id}
                  className="w-full grid grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)] gap-x-8 lg:gap-x-10 gap-y-5 items-start"
                >
                  <div className="w-full max-w-[280px] mx-auto md:mx-0">
                    {post.image && (
                      <Link
                        href={`/blog/${post.id}`}
                        className="relative block w-full aspect-[4/3] overflow-hidden hover:opacity-95 transition-opacity"
                      >
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 280px, 280px"
                        />
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-col min-w-0 w-full md:min-h-[11.25rem] lg:min-h-[13.125rem]">
                    <div className="flex-1">
                      {post.dateFull && (
                        <p className="text-[#3D1A0A]/45 text-xs tracking-wide mb-3">
                          {post.dateFull}
                        </p>
                      )}
                      <Link href={`/blog/${post.id}`}>
                        <h3 className="text-lg sm:text-xl text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors mb-4 leading-snug font-normal">
                          {post.title}
                        </h3>
                      </Link>
                      <p className="text-[#3D1A0A]/75 text-sm sm:text-[15px] leading-relaxed">
                        {body}
                      </p>
                      {spoiler && (
                        <p className="text-[#3D1A0A]/75 text-sm sm:text-[15px] leading-relaxed mt-3">
                          {spoiler}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/blog/${post.id}`}
                      className="flex items-center justify-center w-full mt-8 lg:mt-6 py-2.5 sm:py-1.5 bg-[#3D1A0A] text-[#E9C892] text-xs sm:text-sm tracking-wide hover:bg-[#7D4C2C] transition-colors"
                    >
                      Читать полностью &gt;
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
