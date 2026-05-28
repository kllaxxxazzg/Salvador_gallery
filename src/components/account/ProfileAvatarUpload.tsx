"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Camera, User } from "lucide-react";

type ProfileAvatarUploadProps = {
  size?: "md" | "lg";
};

export default function ProfileAvatarUpload({ size = "lg" }: ProfileAvatarUploadProps) {
  const { data: session, update } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const box = size === "lg" ? "w-28 h-28" : "w-20 h-20";
  const icon = size === "lg" ? 36 : 32;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await fetch("/api/account/avatar", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Не удалось загрузить фото");
        return;
      }

      await update({ image: data.image });
    } catch {
      setError("Не удалось загрузить фото");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex items-center gap-5">
        <div
          className={`${box} rounded-full bg-[#7D4C2C]/20 flex items-center justify-center overflow-hidden shrink-0 border-2 border-[#7D4C2C]/30`}
        >
          {session?.user?.image ? (
            <Image
              src={session.user.image}
              alt="Аватар"
              width={112}
              height={112}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={icon} className="text-[#7D4C2C]" />
          )}
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFile}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#391F12] text-[#E9C892] text-sm hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
          >
            <Camera size={16} />
            {uploading ? "Загрузка..." : "Загрузить фото"}
          </button>
          <p className="text-[#7D4C2C]/60 text-xs mt-2">JPG, PNG, WebP или GIF, до 2 МБ</p>
        </div>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </div>
  );
}
