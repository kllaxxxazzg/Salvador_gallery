"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Plus, X, Trash2, Pencil } from "lucide-react";

type BlogRow = {
  id: string;
  title: string;
  excerpt: string;
  image: string | null;
  published: number;
  created_at: string;
};

const emptyForm = {
  title: "",
  excerpt: "",
  content: "",
  image: "",
  published: true,
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  const load = () =>
    fetch("/api/admin/blog")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setPosts(data);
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

  const startEdit = async (post: BlogRow) => {
    setError("");
    const res = await fetch(`/api/admin/blog/${post.id}`);
    if (!res.ok) {
      setError("Не удалось загрузить статью");
      return;
    }
    const full = await res.json();
    setEditingId(post.id);
    setForm({
      title: full.title ?? post.title,
      excerpt: full.excerpt ?? post.excerpt,
      content: full.content ?? "",
      image: full.image ?? post.image ?? "",
      published: full.published === 1,
    });
    setShowForm(true);
  };

  const handleImagePick = () => {
    setUploadTargetId(null);
    fileRef.current?.click();
  };

  const handleCoverPickFromTable = (postId: string) => {
    setUploadTargetId(postId);
    fileRef.current?.click();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = uploadTargetId;
    e.target.value = "";
    setUploadTargetId(null);
    if (!file) return;

    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("image", file);

    const res = await fetch("/api/admin/blog/upload", { method: "POST", body: fd });
    setUploading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Не удалось загрузить фото");
      return;
    }

    const data = await res.json();
    if (!data.image) return;

    if (targetId) {
      const patchRes = await fetch(`/api/admin/blog/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: data.image }),
      });
      if (patchRes.ok) {
        setPosts((prev) =>
          prev.map((p) => (p.id === targetId ? { ...p, image: data.image } : p))
        );
        if (editingId === targetId) {
          setForm((f) => ({ ...f, image: data.image }));
        }
      }
      return;
    }

    setForm((f) => ({ ...f, image: data.image }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim() || !form.image.trim()) {
      setError("Заполните заголовок, краткое описание, текст и загрузите фото");
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      image: form.image.trim(),
      published: form.published,
    };

    const res = editingId
      ? await fetch(`/api/admin/blog/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/blog", {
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

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Удалить статью «${title}»?`)) return;
    const res = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Не удалось удалить");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) resetForm();
  };

  const togglePublished = async (post: BlogRow) => {
    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !post.published }),
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, published: post.published ? 0 : 1 } : p
        )
      );
    }
  };

  return (
    <div className="p-8">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleImageUpload}
      />

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl text-[#3D1A0A]">
          Блог <span className="text-[#3D1A0A]/40 text-lg ml-2">{posts.length}</span>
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
          {showForm && !editingId ? "Отмена" : "Добавить статью"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#E9C892] p-6 border-2 border-[#7D4C2C] rounded-lg mb-8">
          <h2 className="text-[#3D1A0A] font-semibold mb-5">
            {editingId ? "Редактировать статью" : "Новая статья"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Заголовок *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Краткое описание (на списке) *</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                rows={2}
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50 resize-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">
                Текст статьи * (HTML: &lt;p&gt;, &lt;h2&gt;)
              </label>
              <textarea
                value={form.content}
                onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                rows={8}
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50 resize-y"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">URL обложки</label>
              <input
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="/uploads/blog/..."
                className="w-full border border-[#3D1A0A]/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D1A0A]/50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-[#3D1A0A]/60 mb-1 block">Обложка *</label>
              <div className="flex flex-wrap items-start gap-4">
                <button
                  type="button"
                  onClick={handleImagePick}
                  disabled={uploading}
                  className="px-4 py-2.5 border border-[#3D1A0A]/25 rounded-lg text-sm text-[#3D1A0A] hover:bg-[#3D1A0A]/5 disabled:opacity-60"
                >
                  {uploading ? "Загрузка..." : form.image ? "Заменить фото" : "Выбрать с устройства"}
                </button>
                {form.image && (
                  <div className="relative w-28 h-20 rounded overflow-hidden border border-[#3D1A0A]/20 shrink-0">
                    <Image src={form.image} alt="" fill className="object-cover" sizes="112px" />
                  </div>
                )}
              </div>
              <p className="text-xs text-[#3D1A0A]/45 mt-1.5">JPG, PNG, WebP или GIF, до 5 МБ</p>
            </div>
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-sm text-[#3D1A0A]/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                  className="rounded border-[#3D1A0A]/30"
                />
                Опубликовать на сайте
              </label>
            </div>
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
        ) : posts.length === 0 ? (
          <div className="text-center py-16 text-[#3D1A0A]/40">
            <p>Статей пока нет</p>
            <p className="text-sm mt-1">Добавьте первую статью кнопкой выше</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#3D1A0A]/10 text-[#3D1A0A]/50 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Статья</th>
                <th className="px-4 py-3 text-left">Описание</th>
                <th className="px-4 py-3 text-center">Статус</th>
                <th className="px-4 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr
                  key={post.id}
                  className="border-b border-[#3D1A0A]/5 hover:bg-[#3D1A0A]/2 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleCoverPickFromTable(post.id)}
                        title="Загрузить обложку"
                        className="relative w-14 h-10 shrink-0 rounded-lg overflow-hidden border border-[#3D1A0A]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D1A0A]/40"
                      >
                        {post.image ? (
                          <Image
                            src={post.image}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-[10px] text-[#3D1A0A]/40 bg-[#3D1A0A]/5">
                            Фото
                          </span>
                        )}
                      </button>
                      <p className="text-[#3D1A0A] font-medium line-clamp-2 max-w-xs">{post.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#3D1A0A]/60 max-w-sm">
                    <p className="line-clamp-2 text-xs">{post.excerpt}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => togglePublished(post)}
                      className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                        post.published
                          ? "font-medium bg-[#7A7830]/20 text-[#7A7830]"
                          : "bg-[#3D1A0A]/8 text-[#3D1A0A]/50 hover:bg-[#3D1A0A]/12"
                      }`}
                    >
                      {post.published ? "Опубликовано" : "Черновик"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(post)}
                        className="text-[#3D1A0A]/30 hover:text-[#3D1A0A] p-1"
                        title="Редактировать"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id, post.title)}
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
