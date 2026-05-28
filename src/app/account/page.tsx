"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, Heart, ShoppingBag, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import FavoritesArtworkGrid from "@/components/favorites/FavoritesArtworkGrid";
import ProfileAvatarUpload from "@/components/account/ProfileAvatarUpload";
import UserAvatar from "@/components/account/UserAvatar";

type OrderItem = {
  price: number;
  artworkId: string;
  title: string | null;
  image: string | null;
};

type UserOrder = {
  id: string;
  total: number;
  status: string;
  statusLabel: string;
  deliveryType: string | null;
  createdAt: string;
  items: OrderItem[];
};

const baseTabs = [
  { id: "profile", label: "Профиль", icon: User },
  { id: "orders", label: "Заказы", icon: ShoppingBag },
  { id: "favorites", label: "Избранное", icon: Heart },
] as const;

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [active, setActive] = useState<string>("profile");
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const isAdmin = (session?.user as { role?: string })?.role === "admin";

  const tabs = baseTabs.filter((tab) => {
    if (isAdmin && tab.id === "orders") return false;
    if (!isAdmin && tab.id === "orders") return orders.length > 0;
    return true;
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated" || isAdmin) return;

    setOrdersLoading(true);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [status, isAdmin]);

  useEffect(() => {
    if (active === "orders" && !tabs.some((t) => t.id === "orders")) {
      setActive("profile");
    }
  }, [active, tabs]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#7D4C2C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div
      className="max-w-5xl mx-auto px-8 py-12"
      style={{ fontFamily: "'Farabee', Georgia, serif" }}
    >
      <div className="flex items-center gap-6 mb-10 pb-8 border-b border-[#7D4C2C]/20">
        <UserAvatar src={session.user?.image} name={session.user?.name} size={80} />
        <div>
          <h1 className="text-2xl font-serif text-[#391F12]">{session.user?.name}</h1>
          <p className="text-[#7D4C2C] text-sm">{session.user?.email}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="ml-auto flex items-center gap-2 text-[#7D4C2C] hover:text-[#391F12] text-sm transition-colors"
        >
          <LogOut size={16} />
          Выйти
        </button>
      </div>

      <div className="grid md:grid-cols-[200px_1fr] gap-10">
        <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm whitespace-nowrap transition-colors ${
                active === id
                  ? "bg-[#391F12] text-[#E9C892]"
                  : "text-[#7D4C2C] hover:bg-[#7D4C2C]/10"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div>
          {active === "profile" && (
            <div>
              <h2 className="text-xl font-serif text-[#391F12] mb-6">Личные данные</h2>
              <div className="mb-8 pb-8 border-b border-[#7D4C2C]/20">
                <p className="text-[#7D4C2C] text-sm mb-4">Фото профиля</p>
                <ProfileAvatarUpload />
              </div>
              <div className="space-y-4 max-w-md">
                {[
                  { label: "Имя", value: session.user?.name ?? "", placeholder: "Ваше имя" },
                  {
                    label: "Email",
                    value: session.user?.email ?? "",
                    placeholder: "Email",
                    type: "email",
                  },
                ].map(({ label, value, placeholder, type }) => (
                  <div key={label}>
                    <label className="block text-[#7D4C2C] text-sm mb-1.5">{label}</label>
                    <input
                      type={type ?? "text"}
                      defaultValue={value}
                      placeholder={placeholder}
                      className="w-full px-4 py-3 bg-transparent border border-[#7D4C2C]/50 rounded text-[#391F12] focus:outline-none focus:border-[#7D4C2C]"
                    />
                  </div>
                ))}
                <button className="px-8 py-3 bg-[#391F12] text-[#E9C892] text-sm tracking-wider hover:bg-[#7D4C2C] transition-colors">
                  Сохранить
                </button>
              </div>
            </div>
          )}

          {!isAdmin && active === "orders" && orders.length > 0 && (
            <div>
              <h2 className="text-xl font-serif text-[#391F12] mb-6">История заказов</h2>
              {ordersLoading ? (
                <p className="text-[#7D4C2C] text-center py-12">Загрузка...</p>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-[#7D4C2C]/25 rounded-lg p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div>
                          <p className="text-[#391F12] font-medium">
                            Заказ от{" "}
                            {new Date(order.createdAt).toLocaleDateString("ru-RU", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                          <p className="text-[#7D4C2C] text-xs mt-1">
                            {order.deliveryType === "delivery" ? "Доставка" : "Самовывоз"}
                            {" · "}
                            {order.statusLabel}
                          </p>
                        </div>
                        <p className="text-[#391F12] text-lg">
                          {order.total.toLocaleString("ru")} ₽
                        </p>
                      </div>
                      <ul className="space-y-3">
                        {order.items.map((item) => (
                          <li key={`${order.id}-${item.artworkId}`}>
                            <Link
                              href={`/gallery/${item.artworkId}`}
                              className="flex items-center gap-3 group"
                            >
                              {item.image && (
                                <div className="relative w-12 h-12 shrink-0 rounded overflow-hidden border border-[#7D4C2C]/20">
                                  <Image
                                    src={item.image}
                                    alt={item.title ?? ""}
                                    fill
                                    className="object-cover"
                                    sizes="48px"
                                  />
                                </div>
                              )}
                              <span className="text-[#391F12] group-hover:text-[#7D4C2C] transition-colors flex-1 min-w-0 truncate">
                                {item.title ?? "Работа"}
                              </span>
                              <span className="text-[#7D4C2C] shrink-0">
                                {item.price.toLocaleString("ru")} ₽
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {active === "favorites" && (
            <div>
              <h2 className="text-xl font-serif text-[#391F12] mb-6">Избранное</h2>
              <FavoritesArtworkGrid compact showBuyButton />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
