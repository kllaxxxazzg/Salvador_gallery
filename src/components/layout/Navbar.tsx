"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Heart, User, LogOut, Menu, X, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/hooks/useCart";

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCart();

  const linkClass = "text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors text-sm tracking-widest lowercase";

  return (
    <nav className="w-full py-4 px-8 flex items-center justify-between relative z-50">
      <Link href="/" className="flex items-center gap-2 shrink-0">
        <Image
          src="/logo.svg"
          alt="Сальвадор"
          width={107}
          height={67}
          priority
          className="h-10 w-auto"
        />
      </Link>

      <div className="hidden md:flex items-center gap-8"
      style={{ fontFamily: "'Farabee', Georgia, serif"}}>
        <Link href="/gallery" className={linkClass}>галерея</Link>
        <Link href="/authors" className={linkClass}>авторы</Link>
        <Link href="/about" className={linkClass}>о нас</Link>
        <Link href="/contacts" className={linkClass}>контакты</Link>
        <Link href="/blog" className={linkClass}>блог</Link>
      </div>

      <div className="hidden md:flex items-center gap-5">
        <Link href="/favorites" className="text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors">
          <Heart size={18} strokeWidth={1.5}/>
        </Link>
        <Link href="/cart" className="relative text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors">
          <ShoppingBag size={18} strokeWidth={1.5}/>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#3D1A0A] text-[#E9C892] text-[9px] flex items-center justify-center leading-none">
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>
        {session ? (
          <div className="flex items-center gap-3">
            {(session.user as { role?: string })?.role === "admin" && (
              <Link href="/admin" className="text-[#3D1A0A]/50 hover:text-[#3D1A0A] transition-colors text-xs tracking-wider border border-[#3D1A0A]/20 px-2 py-0.5 rounded">
                admin
              </Link>
            )}
            <Link href="/account" className="text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors">
              <User size={18} strokeWidth={1.5}/>
            </Link>
            <button onClick={() => signOut()} className="text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors">
              <LogOut size={16} strokeWidth={1.5}/>
            </button>
          </div>
        ) : (
          <Link href="/auth/login" className="text-[#3D1A0A] hover:text-[#7D4C2C] transition-colors text-sm tracking-widest lowercase"
          style={{ fontFamily: "'Farabee', Georgia, serif"}}>
            логин
          </Link>
        )}
      </div>

      <button className="md:hidden text-[#3D1A0A]" onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
      </button>

      {mobileOpen && (
        <div className="absolute top-full left-0 w-full bg-[#E9C892] border-t border-[#3D1A0A]/20 py-6 px-8 flex flex-col gap-4 md:hidden z-50">
          <Link href="/gallery" onClick={() => setMobileOpen(false)} className={linkClass}>галерея</Link>
          <Link href="/authors" onClick={() => setMobileOpen(false)} className={linkClass}>авторы</Link>
          <Link href="/about" onClick={() => setMobileOpen(false)} className={linkClass}>о нас</Link>
          <Link href="/contacts" onClick={() => setMobileOpen(false)} className={linkClass}>контакты</Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)} className={linkClass}>блог</Link>
          <div className="flex gap-5 pt-2 border-t border-[#3D1A0A]/20">
            <Link href="/favorites" onClick={() => setMobileOpen(false)}>
              <Heart size={18} className="text-[#3D1A0A]" strokeWidth={1.5}/>
            </Link>
            {session ? (
              <>
                <Link href="/account" onClick={() => setMobileOpen(false)}>
                  <User size={18} className="text-[#3D1A0A]" strokeWidth={1.5}/>
                </Link>
                <button onClick={() => { signOut(); setMobileOpen(false); }}>
                  <LogOut size={18} className="text-[#3D1A0A]" strokeWidth={1.5}/>
                </button>
              </>
            ) : (
              <Link href="/auth/login" onClick={() => setMobileOpen(false)} className={linkClass}>логин</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
