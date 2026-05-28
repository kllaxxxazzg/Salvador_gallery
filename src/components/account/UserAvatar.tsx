"use client";

import Image from "next/image";
import { User } from "lucide-react";

type UserAvatarProps = {
  src?: string | null;
  name?: string | null;
  size: number;
  className?: string;
};

export default function UserAvatar({ src, name, size, className = "" }: UserAvatarProps) {
  const iconSize = Math.round(size * 0.4);

  return (
    <div
      className={`rounded-full bg-[#7D4C2C]/20 flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={name ? `Аватар ${name}` : "Аватар"}
          width={size}
          height={size}
          className="w-full h-full object-cover"
        />
      ) : (
        <User size={iconSize} className="text-[#7D4C2C]" />
      )}
    </div>
  );
}
