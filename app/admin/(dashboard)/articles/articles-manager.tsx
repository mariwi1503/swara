"use client";

import { useState, type FormEvent } from "react";
import { Share } from "@/app/_components/icons";
import { articleCategories } from "@/app/_data/article-types";
import Toast, { type ToastMessage } from "../../_components/toast";
import MediaUploadField from "../../_components/media-upload-field";
import RichTextEditor from "../../_components/rich-text-editor";

export type AdminArticleRow = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  coverUrl: string;
  coverAlt: string;
  content: string;
  isPublished: boolean;
};

type FormState = Omit<AdminArticleRow, "id" | "slug" | "date">;

const emptyForm: FormState = {
  title: "",
  excerpt: "",
  category: "Organisasi",
  coverUrl: "",
  coverAlt: "",
  content: "",
  isPublished: true,
};

const inputCls =
  "w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2.5 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none";

const PAGE_SIZE = 12;

export default function ArticlesManager({ initialArticles }: { initialArticles: AdminArticleRow[] }) {
  const [articles, setArticles] = useState<AdminArticleRow[]>(initialArticles);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "title_asc" | "published_first">("date_desc");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editorSessionKey, setEditorSessionKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<ToastMessage | null>(null);

  const filtered = articles
    .filter((a) => {
      if (categoryFilter && a.category !== categoryFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "title_asc":
          return a.title.localeCompare(b.title, "id");
        case "published_first":
          if (a.isPublished !== b.isPublished) return a.isPublished ? -1 : 1;
          return (b.date || "").localeCompare(a.date || "");
        default:
          return (b.date || "").localeCompare(a.date || "") || b.id - a.id;
      }
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      content: "",
    });
    setFeedback(null);
    setEditorSessionKey((k) => k + 1);
    setModalOpen(true);
  }

  function openEdit(a: AdminArticleRow) {
    setEditingId(a.id);
    setForm({
      title: a.title,
      excerpt: a.excerpt,
      category: a.category,
      coverUrl: a.coverUrl,
      coverAlt: a.coverAlt,
      content: a.content,
      isPublished: a.isPublished,
    });
    setFeedback(null);
    setEditorSessionKey((k) => k + 1);
    setModalOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const url = editingId ? `/api/admin/articles/${editingId}` : "/api/admin/articles";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menyimpan artikel." });
        return;
      }

      const row = payload.data;
      const mapped: AdminArticleRow = {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        category: row.category,
        date: row.date ?? "",
        coverUrl: row.coverUrl ?? "",
        coverAlt: row.coverAlt ?? "",
        content: row.content ?? form.content,
        isPublished: row.isPublished,
      };

      setArticles((prev) => (editingId ? prev.map((a) => (a.id === editingId ? mapped : a)) : [mapped, ...prev]));
      setModalOpen(false);
      setFeedback({
        type: "success",
        text: editingId ? `Artikel "${mapped.title}" berhasil diperbarui.` : `Artikel "${mapped.title}" berhasil ditambahkan.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function onShareArticle(a: AdminArticleRow) {
    const url = `${window.location.origin}/articles/${a.slug}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: a.title, text: a.excerpt, url });
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ type: "success", text: `Tautan artikel "${a.title}" disalin: ${url}` });
    } catch {
      window.prompt("Salin tautan artikel:", url);
    }
  }

  async function onDelete(a: AdminArticleRow) {
    if (!window.confirm(`Hapus artikel "${a.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    setDeletingId(a.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/articles/${a.id}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menghapus artikel." });
        return;
      }
      setArticles((prev) => prev.filter((item) => item.id !== a.id));
      setFeedback({ type: "success", text: `Artikel "${a.title}" berhasil dihapus.` });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Toast message={modalOpen ? null : feedback} onClose={() => setFeedback(null)} />

      {/* Toolbar bar above table card */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-swara-950/40"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari artikel..."
              className="w-full rounded-xl border border-swara-950/12 bg-white py-2 pr-3.5 pl-10 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter kategori artikel"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
          >
            <option value="">Filter: Semua kategori</option>
            {articleCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Urutkan artikel"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as typeof sortBy);
              setPage(1);
            }}
            className="rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
          >
            <option value="date_desc">Urutkan: Terbaru</option>
            <option value="title_asc">Judul (A → Z)</option>
            <option value="published_first">Terbit dulu</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="w-fit cursor-pointer rounded-xl bg-swara-primary px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-swara-primary-dark"
        >
          + Tulis Artikel
        </button>
      </div>

      {/* Article Card Grid (up to 6 columns across) */}
      {paginated.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {paginated.map((a) => (
            <article
              key={a.id}
              tabIndex={0}
              onClick={() => openEdit(a)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openEdit(a);
                }
              }}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-swara-950/8 bg-white shadow-xs transition hover:border-swara-primary/35 hover:shadow-md focus-visible:ring-2 focus-visible:ring-swara-primary focus-visible:outline-none"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-swara-950">
                {a.coverUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={a.coverUrl}
                    alt={a.coverAlt || a.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-swara-primary to-swara-950 px-3 text-center">
                    <span className="font-serif text-lg text-white/85 italic">SWARA</span>
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs backdrop-blur-xs ${
                      a.isPublished ? "bg-emerald-500/90 text-white" : "bg-slate-800/80 text-white"
                    }`}
                  >
                    {a.isPublished ? "Terbit" : "Draf"}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate rounded-full bg-swara-primary/10 px-2 py-0.5 font-semibold text-swara-primary">
                    {a.category}
                  </span>
                  <span className="shrink-0 text-swara-950/45">{a.date || "—"}</span>
                </div>

                <h3 className="mt-2.5 line-clamp-2 text-sm leading-snug font-bold text-swara-950 group-hover:text-swara-primary">
                  {a.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-swara-950/60">{a.excerpt}</p>

                <div
                  className="mt-auto flex items-center justify-between border-t border-swara-950/6 pt-3 mt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[11px] font-medium text-swara-950/40">Klik kartu untuk edit</span>
                  <div className="inline-flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onShareArticle(a)}
                      aria-label={`Bagikan artikel ${a.title}`}
                      title="Bagikan artikel"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-swara-950/55 transition hover:bg-swara-primary/10 hover:text-swara-primary"
                    >
                      <Share className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(a)}
                      disabled={deletingId === a.id}
                      aria-label={`Hapus artikel ${a.title}`}
                      title="Hapus artikel"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-red-500/80 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-swara-950/8 bg-white px-6 py-14 text-center text-sm text-swara-950/50 shadow-xs">
          Tidak ada artikel yang cocok.
        </div>
      )}

      {/* Pagination Bar */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-swara-950/8 bg-white px-5 py-3 text-xs text-swara-950/60 shadow-xs sm:flex-row">
        <span>
          {filtered.length === 0
            ? "0 artikel"
            : `Menampilkan ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, filtered.length)} dari ${filtered.length} artikel`}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-lg border border-swara-950/12 bg-white px-3 py-1.5 font-semibold text-swara-950/75 transition hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Sebelumnya
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={num === safePage ? "page" : undefined}
              className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 font-semibold transition ${
                num === safePage
                  ? "bg-swara-primary text-white shadow-xs"
                  : "border border-swara-950/12 bg-white text-swara-950/75 hover:bg-swara-950/5"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer rounded-lg border border-swara-950/12 bg-white px-3 py-1.5 font-semibold text-swara-950/75 transition hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Berikutnya →
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingId ? "Edit Artikel" : "Tulis Artikel Baru"}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-sm text-swara-950/60 hover:bg-swara-950/5"
              >
                ✕
              </button>
            </div>

            {feedback && (
              <p role="alert" className="mt-4 rounded-xl border border-red-600/25 bg-red-50 px-4 py-3 text-sm text-red-900">
                {feedback.text}
              </p>
            )}

            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Judul Artikel *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    className={inputCls}
                    placeholder="Judul artikel"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Kategori *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className={inputCls}
                  >
                    {articleCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Teks Alt Sampul (opsional)</label>
                  <input
                    value={form.coverAlt}
                    onChange={(e) => setForm((prev) => ({ ...prev, coverAlt: e.target.value }))}
                    className={inputCls}
                    placeholder="Deskripsi singkat foto sampul"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Ringkasan (Excerpt) *</label>
                  <textarea
                    required
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    className={inputCls}
                    placeholder="Ringkasan 1-2 kalimat untuk kartu dan SEO..."
                  />
                </div>

                <div className="sm:col-span-2">
                  <MediaUploadField
                    label="Foto Sampul (opsional)"
                    folder="articles"
                    value={form.coverUrl}
                    onChange={(url) => setForm((prev) => ({ ...prev, coverUrl: url }))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Isi Artikel *</label>
                <RichTextEditor
                  key={editorSessionKey}
                  value={form.content}
                  onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
                  placeholder="Tulis isi artikel lengkap dengan subjudul, daftar, kutipan, atau tautan..."
                />
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((prev) => ({ ...prev, isPublished: e.target.checked }))}
                    className="h-4 w-4 accent-swara-primary"
                  />
                  <span>Terbitkan di website</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-swara-950/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-swara-950/15 px-5 py-2.5 text-sm font-semibold text-swara-950 hover:bg-swara-950/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-full bg-swara-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-swara-primary-dark disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Artikel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
