"use client";

import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import UserAvatar from "@/components/account/UserAvatar";

type UserRow = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  created_at: string;
};

export default function AdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setUsers(data);
    }).finally(() => setLoading(false));
  }, []);

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (!confirm(`Сменить роль на «${newRole}»?`)) return;
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: newRole }),
    });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl text-[#3D1A0A] mb-8">
        Пользователи <span className="text-[#3D1A0A]/40 text-lg ml-2">{users.length}</span>
      </h1>

      <div className="bg-[#E9C892] p-5 border-[#7D4C2C] border-2 rounded-lg">
        {loading ? (
          <div className="p-8 text-center text-[#3D1A0A]/40">Загрузка...</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#3D1A0A]/10 text-[#3D1A0A]/50 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Пользователь</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Роль</th>
                <th className="px-4 py-3 text-left">Дата регистрации</th>
                <th className="px-4 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-[#3D1A0A]/5 hover:bg-[#3D1A0A]/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar src={user.image} name={user.name} size={32} />
                      <span className="text-[#3D1A0A] font-medium">{user.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#3D1A0A]/60">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      user.role === "admin"
                        ? "bg-[#3D1A0A] text-[#E9C892]"
                        : "bg-[#3D1A0A]/10 text-[#3D1A0A]/60"
                    }`}>
                      {user.role === "admin" && <Shield size={10} />}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#3D1A0A]/40 text-xs">
                    {new Date(user.created_at).toLocaleDateString("ru")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleRole(user.id, user.role)}
                      className="text-xs px-3 py-1.5 border border-[#3D1A0A]/20 text-[#3D1A0A]/60 rounded-lg hover:border-[#3D1A0A]/50 hover:text-[#3D1A0A] transition-colors"
                    >
                      {user.role === "admin" ? "→ user" : "→ admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
