"use client";

import { useEffect, useState } from "react";
import { Package } from "lucide-react";

type OrderRow = {
  id: string;
  total: number;
  status: string;
  created_at: string;
  userName: string | null;
  userEmail: string | null;
};

const statusLabel: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Ожидает",   cls: "bg-yellow-100 text-yellow-700" },
  paid:      { label: "Оплачен",   cls: "bg-green-100 text-green-700" },
  shipped:   { label: "Отправлен", cls: "bg-blue-100 text-blue-700" },
  completed: { label: "Выполнен",  cls: "bg-[#7A7830]/20 text-[#7A7830]" },
  cancelled: { label: "Отменён",   cls: "bg-red-100 text-red-500" },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setOrders(data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl text-[#3D1A0A] mb-8">
        Заказы <span className="text-[#3D1A0A]/40 text-lg ml-2">{orders.length}</span>
      </h1>

      <div className="bg-[#E9C892] p-5 border-[#7D4C2C] border-2 rounded-lg">
        {loading ? (
          <div className="p-8 text-center text-[#3D1A0A]/40">Загрузка...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-[#3D1A0A]/40">
            <Package size={36} className="mx-auto mb-3 opacity-30" />
            <p>Заказов пока нет</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#3D1A0A]/10 text-[#3D1A0A]/50 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">ID заказа</th>
                <th className="px-4 py-3 text-left">Покупатель</th>
                <th className="px-4 py-3 text-right">Сумма</th>
                <th className="px-4 py-3 text-center">Статус</th>
                <th className="px-4 py-3 text-left">Дата</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const st = statusLabel[order.status] ?? { label: order.status, cls: "bg-gray-100 text-gray-500" };
                return (
                  <tr key={order.id} className="border-b border-[#3D1A0A]/5 hover:bg-[#3D1A0A]/2 transition-colors">
                    <td className="px-4 py-3 text-[#3D1A0A]/40 text-xs">{order.id.slice(0, 8)}…</td>
                    <td className="px-4 py-3">
                      <p className="text-[#3D1A0A] font-medium">{order.userName ?? "—"}</p>
                      <p className="text-[#3D1A0A]/40 text-xs">{order.userEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-right text-[#7A7830] font-semibold">
                      {order.total.toLocaleString("ru")} ₽
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#3D1A0A]/40 text-xs">
                      {new Date(order.created_at).toLocaleDateString("ru")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
