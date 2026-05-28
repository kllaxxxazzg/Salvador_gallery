"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

type BlogPostDetail = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string | null;
  dateFull: string;
};

export default function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<BlogPostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/blog/${id}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (data?.id) setPost(data);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div
        className="max-w-3xl mx-auto px-8 py-12 text-[#3D1A0A]/40"
        style={{ fontFamily: "'Farabee', Georgia, serif" }}
      >
        Загрузка...
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-12 text-center">
        <p className="text-[#3D1A0A] mb-6">Статья не найдена</p>
        <Link href="/blog" className="text-[#7D4C2C] hover:underline">
          ← К блогу
        </Link>
      </div>
    );
  }

  return (
    <div
      className="max-w-3xl mx-auto px-8 py-12"
      style={{ fontFamily: "'Farabee', Georgia, serif" }}
    >
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-[#7D4C2C] hover:text-[#391F12] text-sm mb-8 transition-colors"
      >
        <ArrowLeft size={16} />
        Назад к блогу
      </Link>

      <p className="text-[#7D4C2C] text-xs tracking-widest uppercase mb-4">{post.dateFull}</p>
      <h1
        className="text-3xl md:text-4xl text-[#391F12] mb-8 leading-snug"
        style={{ fontFamily: "'Farabee', Georgia, serif" }}
      >
        {post.title}
      </h1>

      {post.image && (
        <div className="relative w-full aspect-[16/10] mb-10 overflow-hidden">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>
      )}

      <div
        className="text-[#7D4C2C] leading-relaxed [&_p]:mb-5 [&_h2]:text-xl [&_h2]:text-[#391F12] [&_h2]:mt-8 [&_h2]:mb-3"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </div>
  );
}
