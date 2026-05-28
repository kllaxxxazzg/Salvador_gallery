"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Trash2, Plus, X, Pencil } from "lucide-react";

type ArtworkRow = {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  created_at: string;
  artistName: string | null;
};

type ArtworkDetail = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  image: string;
  category: string;
  style: string | null;
  medium: string | null;
  size: string | null;
  year: number | null;
  artistId: string;
  artistName: string | null;
};

const categories = ["живопись", "графика", "скульптура", "цифровое", "фотография"];

type AuthorOption = { id: string; name: string };

const emptyForm = {
  title: "",
  description: "",
  price: "",
  image: "",
  category: "живопись",
  style: "",
  medium: "",
  size: "",
  year: "",
  authorId: "",
};

export default function AdminArtworks() {
  const [artworks, setArtworks] = useState<ArtworkRow[]>([]);
  const [authors, setAuthors] = useState<AuthorOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [error, setError] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);

  const load = () => fetch("/api/admin/artworks").then((r) => r.json()).then(setArtworks).catch(() => {});
  const loadAuthors = () =>
    fetch("/api/admin/authors")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAuthors(data.map((a: { id: string; name: string }) => ({ id: a.id, name: a.name })));
        }
      })
      .catch(() => {});

  useEffect(() => {
    load();
    loadAuthors();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const openCreate = () => {
    if (showForm && !editingId) {
      resetForm();
    } else {
      setEditingId(null);
      setForm(emptyForm);
      setShowForm(true);
      setError("");
    }
  };

  const startEdit = async (id: string) => {
    setLoadingEdit(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/artworks/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "Не удалось загрузить работу");
        return;
      }
      const artwork = data as ArtworkDetail;
      setEditingId(id);
      setForm({
        title: artwork.title,
        description: artwork.description ?? "",
        price: String(artwork.price),
        image: artwork.image,
        category: artwork.category,
        style: artwork.style ?? "",
        medium: artwork.medium ?? "",
        size: artwork.size ?? "",
        year: artwork.year != null ? String(artwork.year) : "",
        authorId: artwork.artistId,
      });
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Не удалось загрузить работу");
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/admin/artworks/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Не удалось загрузить изображение");
        return;
      }
      setForm((p) => ({ ...p, image: data.image }));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Удалить «${title}»?`)) return;
    await fetch(`/api/admin/artworks/${id}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    setArtworks((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.title || !form.price || !form.image || !form.authorId) {
      setError("Название, цена, изображение и автор обязательны");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      image: form.image,
      category: form.category,
      style: form.style.trim() || null,
      medium: form.medium.trim() || null,
      size: form.size.trim() || null,
      year: form.year ? Number(form.year) : null,
      authorId: form.authorId,
    };

    setSaving(true);
    const res = editingId
      ? await fetch(`/api/admin/artworks/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/artworks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
    setSaving(false);

    if (res.ok) {
      resetForm();
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Ошибка сохранения");
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl text-[#3D1A0A]">
          Работы <span className="text-[#3D1A0A]/40 text-lg ml-2">{artworks.length}</span>
        </h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-[#3D1A0A] text-[#E9C892] text-sm rounded-lg hover:bg-[#7D4C2C] transition-colors"
        >
          {showForm && !editingId ? <X size={15} /> : <Plus size={15} />}
          {showForm && !editingId ? "Отмена" : "Добавить"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#E9C892] p-6 border-2 border-[#7D4C2C] rounded-lg mb-8">
          <h2 className="text-[#3D1A0A] font-semibold mb-5">
            {editingId ? "Редактировать работу" : "Новая работа"}
          </h2>
          {loadingEdit ? (
            <p className="text-[#3D1A0A]/50 text-sm py-8">Загрузка...</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Название *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Цена (₽) *</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Категория</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Автор *</label>
                  <select
                    value={form.authorId}
                    onChange={(e) => setForm((p) => ({ ...p, authorId: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  >
                    <option value="">Выберите автора</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Фото работы *</label>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <div className="flex flex-wrap items-start gap-4">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      disabled={uploading}
                      className="px-4 py-2.5 border border-[#3D1A0A]/25 rounded-lg text-sm text-[#3D1A0A] hover:bg-[#3D1A0A]/5 disabled:opacity-60"
                    >
                      {uploading ? "Загрузка..." : form.image ? "Заменить фото" : "Выбрать с устройства"}
                    </button>
                    {form.image && (
                      <div className="relative w-24 h-28 rounded overflow-hidden border border-[#3D1A0A]/20 shrink-0">
                        <Image src={form.image} alt="Превью" fill className="object-cover" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-[#3D1A0A]/45 mt-1.5">JPG, PNG, WebP или GIF, до 5 МБ</p>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Описание</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    rows={3}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50 resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Техника</label>
                  <input
                    value={form.medium}
                    onChange={(e) => setForm((p) => ({ ...p, medium: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Размер</label>
                  <input
                    value={form.size}
                    onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                    placeholder="60×80 см"
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Стиль</label>
                  <input
                    value={form.style}
                    onChange={(e) => setForm((p) => ({ ...p, style: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Год</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                    className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                </div>
              </div>
              {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
              <div className="flex gap-3 mt-5">
                <button
                  type="submit"
                  disabled={saving || uploading}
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
            </>
          )}
        </form>
      )}

      <div className="bg-[#E9C892] p-5 border-[#7D4C2C] border-2 rounded-lg">
        {artworks.length === 0 ? (
          <div className="text-center py-16 text-[#3D1A0A]/40">
            <p>Работы из БД не найдены.</p>
            <p className="text-sm mt-1">Добавьте первую работу через форму выше.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#3D1A0A]/10 text-[#3D1A0A]/50 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Работа</th>
                <th className="px-4 py-3 text-left">Категория</th>
                <th className="px-4 py-3 text-right">Цена</th>
                <th className="px-4 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {artworks.map((art) => (
                <tr
                  key={art.id}
                  className={`border-b border-[#3D1A0A]/5 hover:bg-[#3D1A0A]/2 transition-colors ${
                    editingId === art.id ? "bg-[#3D1A0A]/5" : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 rounded overflow-hidden shrink-0 relative border border-[#3D1A0A]/10">
                        <Image src={art.image} alt={art.title} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="text-[#3D1A0A] font-medium">{art.title}</p>
                        <p className="text-[#3D1A0A]/40 text-xs">{art.artistName ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#3D1A0A]/60">{art.category}</td>
                  <td className="px-4 py-3 text-right text-[#7A7830] font-medium">
                    {art.price.toLocaleString("ru")} ₽
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(art.id)}
                        disabled={loadingEdit}
                        className="text-[#3D1A0A]/30 hover:text-[#3D1A0A] p-1"
                        title="Редактировать"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(art.id, art.title)}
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
