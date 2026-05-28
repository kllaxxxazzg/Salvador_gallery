"use client";

import { useEffect, useState, useRef } from "react";
import { Plus, X, Trash2, Pencil } from "lucide-react";
import UserAvatar from "@/components/account/UserAvatar";
import { DEFAULT_AUTHOR_BIO } from "@/lib/authors";

type AuthorRow = {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  created_at: string;
  artworksCount: number;
};

const emptyForm = { name: "", bio: DEFAULT_AUTHOR_BIO, image: "" };

export default function AdminAuthors() {
  const [authors, setAuthors] = useState<AuthorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  const load = () =>
    fetch("/api/admin/authors")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAuthors(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const startEdit = (author: AuthorRow) => {
    setEditingId(author.id);
    setForm({
      name: author.name,
      bio: author.bio ?? DEFAULT_AUTHOR_BIO,
      image: author.image ?? "",
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError("Укажите имя автора");
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      bio: form.bio.trim() || DEFAULT_AUTHOR_BIO,
      image: form.image.trim() || null,
    };

    const res = editingId
      ? await fetch(`/api/admin/authors/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/authors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Ошибка сохранения");
      return;
    }

    resetForm();
    setLoading(true);
    load();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Удалить автора «${name}»?`)) return;
    const res = await fetch(`/api/admin/authors/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Не удалось удалить");
      return;
    }
    setAuthors((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAvatarPick = (authorId: string) => {
    setUploadTargetId(authorId);
    fileRef.current?.click();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const authorId = uploadTargetId;
    e.target.value = "";
    setUploadTargetId(null);
    if (!file || !authorId) return;

    const fd = new FormData();
    fd.append("avatar", file);

    const res = await fetch(`/api/admin/authors/${authorId}/avatar`, {
      method: "POST",
      body: fd,
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Не удалось загрузить фото");
      return;
    }

    const data = await res.json();
    setAuthors((prev) =>
      prev.map((a) => (a.id === authorId ? { ...a, image: data.image } : a))
    );
    if (editingId === authorId) {
      setForm((f) => ({ ...f, image: data.image }));
    }
  };

  return (
    <div className="p-8">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleAvatarUpload}
      />

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl text-[#3D1A0A]">
          Авторы <span className="text-[#3D1A0A]/40 text-lg ml-2">{authors.length}</span>
        </h1>
        <button
          type="button"
          onClick={() => {
            if (showForm && !editingId) {
              resetForm();
            } else {
              setEditingId(null);
              setForm(emptyForm);
              setShowForm(true);
              setError("");
            }
          }}
          className="flex items-center gap-2 px-4 py-2 bg-[#3D1A0A] text-[#E9C892] text-sm rounded-lg hover:bg-[#7D4C2C] transition-colors"
        >
          {showForm && !editingId ? <X size={15} /> : <Plus size={15} />}
          {showForm && !editingId ? "Отмена" : "Добавить автора"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#E9C892] p-6 border-2 border-[#7D4C2C] rounded-lg mb-8">
          <h2 className="text-[#3D1A0A] font-semibold mb-5">
            {editingId ? "Редактировать автора" : "Новый автор"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Имя *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Описание</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                rows={4}
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50 resize-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">URL аватара (необязательно)</label>
              <input
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="/images/avatar-1.jpg"
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
              />
            </div>
            {editingId && (
              <div className="md:col-span-2 flex items-center gap-4">
                <UserAvatar src={form.image || null} name={form.name} size={64} />
                <button
                  type="button"
                  onClick={() => handleAvatarPick(editingId)}
                  className="px-4 py-2.5 border border-[#3D1A0A]/25 rounded-lg text-sm text-[#3D1A0A] hover:bg-[#3D1A0A]/5"
                >
                  Загрузить фото
                </button>
              </div>
            )}
          </div>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <div className="flex gap-3 mt-5">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#3D1A0A] text-[#E9C892] text-sm rounded-lg hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
            >
              {saving ? "Сохранение..." : "Сохранить"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2.5 border border-[#3D1A0A]/25 text-[#3D1A0A]/70 text-sm rounded-lg hover:bg-[#3D1A0A]/5"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#E9C892] p-5 border-[#7D4C2C] border-2 rounded-lg">
        {loading ? (
          <div className="p-8 text-center text-[#3D1A0A]/40">Загрузка...</div>
        ) : authors.length === 0 ? (
          <div className="text-center py-16 text-[#3D1A0A]/40">
            <p>Авторов пока нет</p>
            <p className="text-sm mt-1">Добавьте первого автора кнопкой выше</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#3D1A0A]/10 text-[#3D1A0A]/50 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Автор</th>
                <th className="px-4 py-3 text-left">Описание</th>
                <th className="px-4 py-3 text-center">Работ</th>
                <th className="px-4 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {authors.map((author) => (
                <tr
                  key={author.id}
                  className="border-b border-[#3D1A0A]/5 hover:bg-[#3D1A0A]/2 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleAvatarPick(author.id)}
                        title="Загрузить аватар"
                        className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D1A0A]/40"
                      >
                        <UserAvatar src={author.image} name={author.name} size={48} />
                      </button>
                      <p className="text-[#3D1A0A] font-medium">{author.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#3D1A0A]/60 max-w-xs">
                    <p className="line-clamp-2 text-xs">{author.bio ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-center text-[#3D1A0A]/70">
                    {author.artworksCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(author)}
                        className="text-[#3D1A0A]/30 hover:text-[#3D1A0A] p-1"
                        title="Редактировать"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(author.id, author.name)}
                        className="text-[#3D1A0A]/30 hover:text-red-500 p-1"
                        title="Удалить"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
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
