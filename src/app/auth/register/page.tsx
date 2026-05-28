"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PasswordInput from "@/components/auth/PasswordInput";

function SocialIcon({ name }: { name: "google" | "facebook" | "vk" }) {
  if (name === "google") {
    return (
      <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.07 1.53 7.46 2.81l5.45-5.45C33.64 3.86 29.24 2 24 2 14.62 2 6.5 7.38 2.56 15.2l6.6 5.12C11.13 14.02 17.08 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.5 24.5c0-1.57-.14-3.08-.4-4.5H24v9h12.7c-.55 2.97-2.2 5.49-4.7 7.19l7.2 5.58C43.92 37.84 46.5 31.74 46.5 24.5z"
        />
        <path
          fill="#FBBC05"
          d="M9.16 28.32c-.5-1.5-.79-3.1-.79-4.82s.29-3.32.79-4.82l-6.6-5.12C.93 17.05 0 20.44 0 23.5s.93 6.45 2.56 9.44l6.6-5.12z"
        />
        <path
          fill="#34A853"
          d="M24 46c5.24 0 9.64-1.73 12.86-4.69l-7.2-5.58c-2 1.34-4.56 2.14-7.66 2.14-6.92 0-12.87-4.52-14.84-10.82l-6.6 5.12C6.5 40.62 14.62 46 24 46z"
        />
      </svg>
    );
  }

  if (name === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <path
          fill="#1877F2"
          d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.12 24v-8.44H7.08v-3.49h3.04V9.41c0-3.04 1.79-4.72 4.56-4.72 1.32 0 2.7.24 2.7.24v2.98h-1.52c-1.5 0-1.96.94-1.96 1.9v2.28h3.34l-.53 3.49h-2.81V24C19.61 23.1 24 18.1 24 12.07z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#0077FF"
        d="M15.684 0H8.316C1.592 0 0 1.592 0 8.316v7.368C0 22.408 1.592 24 8.316 24h7.368C22.408 24 24 22.408 24 15.684V8.316C24 1.592 22.391 0 15.684 0zm3.692 17.123h-1.744c-.66 0-.864-.525-2.05-1.727-1.033-1-1.49-1.135-1.744-1.135-.356 0-.458.102-.458.593v1.575c0 .424-.135.678-1.253.678-1.846 0-3.896-1.118-5.335-3.202C4.624 10.857 4.03 8.57 4.03 8.096c0-.254.102-.491.593-.491h1.744c.44 0 .61.203.78.677.863 2.49 2.303 4.675 2.896 4.675.22 0 .322-.102.322-.66V9.721c-.068-1.186-.695-1.287-.695-1.71 0-.204.17-.407.44-.407h2.744c.373 0 .508.203.508.643v3.473c0 .372.17.508.271.508.22 0 .407-.136.813-.542 1.254-1.406 2.151-3.574 2.151-3.574.119-.254.322-.491.763-.491h1.744c.525 0 .644.27.525.643-.22 1.017-2.354 4.031-2.354 4.031-.186.305-.254.44 0 .78.186.254.796.779 1.203 1.253.745.847 1.32 1.558 1.473 2.05.17.49-.085.744-.576.744z"
      />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        password: form.password,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Ошибка регистрации");
    } else {
      router.push("/auth/login");
    }
  };

  return (
    <div className="min-h-[80vh] grid md:grid-cols-2">
      <div className="hidden md:flex items-center justify-center bg-[#E9C892] pl-10 pr-4 py-12">
        <div className="w-full max-w-lg aspect-[3/4] bg-[#7D4C2C] rounded-t-full" />
      </div>

      <div className="flex items-center justify-center px-8 md:pl-4 md:pr-10 py-16"
      style={{ fontFamily: "'Farabee', Georgia, serif" }}>
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-serif text-[#391F12] mb-2"
          style={{ fontFamily: "'Farabee', Georgia, serif" }}>
            <span className="text-7xl">Р</span>егистрация
          </h1>
          <p className="text-[#7D4C2C] mb-10">добро пожаловать!</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[#7D4C2C] text-sm mb-1.5">Имя</label>
              <input
                type="text"
                placeholder="Имя"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                autoComplete="name"
                className="w-full px-4 py-3 bg-transparent border border-[#7D4C2C]/50 rounded text-[#391F12] placeholder:text-[#7D4C2C]/40 focus:outline-none focus:border-[#7D4C2C] transition-colors"
              />
            </div>
            <div>
              <label className="block text-[#7D4C2C] text-sm mb-1.5">Email</label>
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
                className="w-full px-4 py-3 bg-transparent border border-[#7D4C2C]/50 rounded text-[#391F12] placeholder:text-[#7D4C2C]/40 focus:outline-none focus:border-[#7D4C2C] transition-colors"
              />
            </div>
            <div>
              <label className="block text-[#7D4C2C] text-sm mb-1.5">Пароль</label>
              <PasswordInput
                value={form.password}
                onChange={(password) => setForm({ ...form, password })}
                placeholder="Введите пароль"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-[#7D4C2C] text-sm mb-1.5">Повторить пароль</label>
              <PasswordInput
                value={form.confirmPassword}
                onChange={(confirmPassword) => setForm({ ...form, confirmPassword })}
                placeholder="Повторите пароль"
                autoComplete="new-password"
              />
            </div>

            {error && <p className="text-red-600 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#391F12] text-[#E9C892] text-sm tracking-widest hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
            >
              {loading ? "Регистрируемся..." : "Зарегистрироваться"}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#7D4C2C]/30" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#E9C892] px-4 text-[#7D4C2C] text-sm">Зарегистрироваться с помощью</span>
            </div>
          </div>

          <div className="flex justify-center gap-4 mb-8">
            {(
              [
                { id: "google", label: "Google" },
                { id: "facebook", label: "Facebook" },
                { id: "vk", label: "VK" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  alert(
                    "OAuth-регистрация (Google/Facebook/VK) пока не подключена в проекте. Если нужно — добавим провайдеры в NextAuth."
                  );
                }}
                className="w-12 h-12 rounded-full bg-[#7D4C2C]/20 hover:bg-[#7D4C2C]/30 transition-colors flex items-center justify-center"
                aria-label={p.label}
                title={p.label}
              >
                <SocialIcon name={p.id} />
              </button>
            ))}
          </div>

          <p className="text-center text-[#7D4C2C] text-sm">
            Есть аккаунт?{" "}
            <Link href="/auth/login" className="text-[#391F12] hover:underline font-medium">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
