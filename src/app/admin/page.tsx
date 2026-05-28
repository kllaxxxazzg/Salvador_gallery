"use client";

import { useEffect, useState } from "react";
import { Users, Images, Package } from "lucide-react";

type Stats = {
  usersCount: number;
  artworksCount: number;
  ordersCount: number;
};

const cards = [
  { key: "usersCount", label: "Пользователи", icon: Users, color: "bg-[#3D1A0A]" },
  { key: "artworksCount", label: "Работы", icon: Images, color: "bg-[#7A7830]" },
  { key: "ordersCount", label: "Заказы", icon: Package, color: "bg-[#7D4C2C]" },
] as const;

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl text-[#3D1A0A] mb-8">Дашборд</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ key, label, icon: Icon, color }) => (
          <div key={key} className="bg-[#E9C892] p-5 border-[#7D4C2C] border-2 rounded-lg">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
              <Icon size={18} className="text-[#E9C892]" strokeWidth={1.5} />
            </div>
            <p className="text-3xl font-bold text-[#3D1A0A]">
              {stats ? stats[key] : "—"}
            </p>
            <p className="text-[#3D1A0A]/50 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
