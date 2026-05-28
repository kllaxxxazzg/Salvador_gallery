"use client";

import { useEffect } from "react";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLikes } from "@/hooks/useLikes";
import FavoritesArtworkGrid from "@/components/favorites/FavoritesArtworkGrid";

export default function FavoritesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { liked, loading } = useLikes();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login");
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="flex items-center gap-3 mb-10">
          <Heart size={24} className="text-[#3D1A0A]/40" strokeWidth={1.5} />
          <h1 className="text-4xl text-[#3D1A0A]" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
            Понравившиеся
          </h1>
        </div>
        <FavoritesArtworkGrid />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      <div className="flex items-center gap-3 mb-10">
        <Heart size={24} className="text-[#3D1A0A]" strokeWidth={1.5} />
        <h1 className="text-4xl text-[#3D1A0A]" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
          Понравившиеся
        </h1>
        {liked.size > 0 && (
          <span className="text-[#3D1A0A]/40 text-sm ml-2">{liked.size}</span>
        )}
      </div>

      <FavoritesArtworkGrid />
    </div>
  );
}
