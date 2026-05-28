import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: "/avatars/**",
      },
      {
        pathname: "/author-avatars/**",
      },
      {
        pathname: "/uploads/artworks/**",
      },
      {
        pathname: "/uploads/blog/**",
      },
      {
        pathname: "/**",
        search: "",
      },
    ],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.cloudinary.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "i.picsum.photos" },
    ],
  },
  // better-sqlite3 is a native module — keep it server-only
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
