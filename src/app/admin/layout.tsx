"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Images, Users, ShoppingCart, LogOut, User, Palette, FileText } from "lucide-react";
import { signOut, useSession } from "next-auth/react";

const nav = [
  { href: "/admin",          label: "Дашборд",  icon: LayoutDashboard },
  { href: "/admin/artworks", label: "Работы",   icon: Images },
  { href: "/admin/authors",  label: "Авторы",   icon: Palette },
  { href: "/admin/blog",     label: "Блог",     icon: FileText },
  { href: "/admin/users",    label: "Юзеры",    icon: Users },
  { href: "/admin/orders",   label: "Заказы",   icon: ShoppingCart },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="admin-panel min-h-screen flex bg-[#E9C892]">
      <aside className="w-56 shrink-0 bg-[#3D1A0A] flex flex-col">
        <div className="px-6 py-6 border-b border-white/10">
          <p className="text-[#E9C892] text-xs tracking-widest uppercase opacity-60">Сальвадор</p>
          <p className="text-[#E9C892] font-semibold mt-0.5">Админ-панель</p>
        </div>

        <nav className="flex-1 py-4">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                  active
                    ? "bg-[#E9C892]/15 text-[#E9C892] border-r-2 border-[#E9C892]"
                    : "text-[#E9C892]/60 hover:text-[#E9C892] hover:bg-white/5"
                }`}
              >
                <Icon size={16} strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </nav>

        {session?.user && (
          <div className="px-6 py-4 border-t border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-[#E9C892]/15 shrink-0 flex items-center justify-center">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt=""
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={18} className="text-[#E9C892]/70" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[#E9C892] text-sm font-medium truncate">
                {session.user.name ?? "Администратор"}
              </p>
              <p className="text-[#E9C892]/50 text-xs truncate">{session.user.email}</p>
            </div>
          </div>
        )}

        <div className="px-6 py-5 border-t border-white/10">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-2 text-[#E9C892]/50 hover:text-[#E9C892] transition-colors text-sm"
          >
            <LogOut size={15} strokeWidth={1.5} />
            Выйти
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
