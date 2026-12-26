"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { formatActivityDate, MAX_ACTIVITY_PHOTOS, photoThumbUrl } from "@/app/_data/activity-types";
import Toast, { type ToastMessage } from "../../_components/toast";
import { toAdminActivity, type AdminActivity } from "./admin-activity";
import PhotosField from "./photos-field";

type FormState = Omit<AdminActivity, "id">;

const emptyForm: FormState = {
  title: "",
  description: "",
  date: "",
  location: "",
  photos: [],
  isPublished: true,
};

const inputCls =
  "w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2.5 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none";
const toolbarCls =
  "rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none";
const pageBtn =
  "cursor-pointer rounded-lg border border-swara-950/12 bg-white px-3 py-1.5 font-semibold text-swara-950/75 transition hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40";

const PAGE_SIZE = 12;

export default function ActivitiesManager({ initialActivities }: { initialActivities: AdminActivity[] }) {
  const [activities, setActivities] = useState(initialActivities);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"" | "published" | "draft">("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<ToastMessage | null>(null);

  const q = query.trim().toLowerCase();
  // Urutan sama dengan halaman publik: terbaru di atas, tanpa tanggal di akhir.
  const filtered = activities
    .filter((a) => {
      if (status === "published" && !a.isPublished) return false;
      if (status === "draft" && a.isPublished) return false;
      return !q || [a.title, a.description, a.location].some((v) => v.toLowerCase().includes(q));
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const busy = saving || uploading;
  const set = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  function openForm(a: AdminActivity | null) {
    if (a) {
      const { id, ...rest } = a;
      setEditingId(id);
      setForm(rest);
    } else {
      setEditingId(null);
      setForm(emptyForm);
    }
    setFeedback(null);
    setModalOpen(true);
  }

  function closeForm() {
    setFeedback(null);
    setModalOpen(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.photos.length === 0) {
      setFeedback({ type: "error", text: "Tambahkan minimal satu foto." });
      return;
    }
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(editingId ? `/api/admin/activities/${editingId}` : "/api/admin/activities", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menyimpan kegiatan." });
        return;
      }

      const saved = toAdminActivity(payload.data);
      setActivities((prev) => (editingId ? prev.map((a) => (a.id === editingId ? saved : a)) : [saved, ...prev]));
      setModalOpen(false);
      setFeedback({
        type: "success",
        text: `Kegiatan "${saved.title}" berhasil ${editingId ? "diperbarui" : "ditambahkan"}.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(a: AdminActivity) {
    if (!window.confirm(`Hapus kegiatan "${a.title}" beserta ${a.photos.length} fotonya? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    setDeletingId(a.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/activities/${a.id}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menghapus kegiatan." });
        return;
      }
      setActivities((prev) => prev.filter((item) => item.id !== a.id));
      setFeedback({ type: "success", text: `Kegiatan "${a.title}" berhasil dihapus.` });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Toast message={modalOpen ? null : feedback} onClose={() => setFeedback(null)} />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            aria-label="Cari kegiatan"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kegiatan..."
            className={`w-full sm:w-64 ${toolbarCls}`}
          />
          <select
            aria-label="Filter status kegiatan"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as typeof status);
              setPage(1);
            }}
            className={toolbarCls}
          >
            <option value="">Filter: Semua status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draf</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => openForm(null)}
          className="w-fit cursor-pointer rounded-xl bg-swara-primary px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-swara-primary-dark"
        >
          + Tambah Kegiatan
        </button>
      </div>

      {paginated.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {paginated.map((a) => (
            <li
              key={a.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-swara-950/8 bg-white shadow-xs transition hover:border-swara-primary/35 hover:shadow-md has-[.card-edit:focus-visible]:ring-2 has-[.card-edit:focus-visible]:ring-swara-primary"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-swara-950">
                {a.photos[0] && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoThumbUrl(a.photos[0].url)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                  <Badge className={a.isPublished ? "bg-emerald-500/90 text-white" : "bg-slate-800/80 text-white"}>
                    {a.isPublished ? "Terbit" : "Draf"}
                  </Badge>
                </div>
                <Badge className="absolute right-2.5 bottom-2.5 bg-swara-950/75 text-white">{a.photos.length} foto</Badge>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[11px] text-swara-950/50">
                  {a.date ? formatActivityDate(a.date) : "Tanggal menyusul"}
                </p>
                <h2 className="mt-1.5 text-sm leading-snug font-bold text-swara-950 group-hover:text-swara-primary">
                  {/* Tombolnya melebar menutupi seluruh kartu. */}
                  <button
                    type="button"
                    onClick={() => openForm(a)}
                    className="card-edit line-clamp-2 cursor-pointer text-left outline-none after:absolute after:inset-0"
                  >
                    {a.title}
                  </button>
                </h2>
                {a.location && <p className="mt-1.5 line-clamp-1 text-xs text-swara-950/60">{a.location}</p>}

                <div className="mt-auto pt-3">
                  <div className="flex items-center justify-between border-t border-swara-950/6 pt-3">
                    <span className="text-[11px] font-medium text-swara-950/40">Klik kartu untuk edit</span>
                    <button
                      type="button"
                      onClick={() => onDelete(a)}
                      disabled={deletingId === a.id}
                      aria-label={`Hapus kegiatan ${a.title}`}
                      title="Hapus kegiatan"
                      className="relative z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-red-500/80 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-swara-950/8 bg-white px-6 py-14 text-center text-sm text-swara-950/50 shadow-xs">
          {activities.length === 0 ? "Belum ada kegiatan. Klik “Tambah Kegiatan” untuk memulai." : "Tidak ada kegiatan yang cocok."}
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-swara-950/8 bg-white px-5 py-3 text-xs text-swara-950/60 shadow-xs sm:flex-row">
        <span>
          {filtered.length === 0
            ? "0 kegiatan"
            : `Menampilkan ${startIndex + 1}–${startIndex + paginated.length} dari ${filtered.length} kegiatan`}
        </span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className={pageBtn}>
            ← Sebelumnya
          </button>
          <span>
            {safePage} / {totalPages}
          </span>
          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className={pageBtn}>
            Berikutnya →
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-form-title"
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 id="activity-form-title" className="text-xl font-bold">
                {editingId ? "Edit Kegiatan" : "Tambah Kegiatan"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                disabled={busy}
                aria-label="Tutup form"
                className="cursor-pointer rounded-lg px-2.5 py-1 text-sm text-swara-950/60 hover:bg-swara-950/5 disabled:opacity-40"
              >
                ✕
              </button>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Judul Kegiatan *" wide>
                  <input
                    required
                    maxLength={200}
                    value={form.title}
                    onChange={(e) => set({ title: e.target.value })}
                    className={inputCls}
                    placeholder="mis. Kelas Public Speaking untuk Pelajar"
                  />
                </Field>
                <Field label="Deskripsi Singkat *" wide>
                  <textarea
                    required
                    rows={2}
                    maxLength={500}
                    value={form.description}
                    onChange={(e) => set({ description: e.target.value })}
                    className={inputCls}
                    placeholder="1-2 kalimat, tampil saat foto dibuka"
                  />
                </Field>
                <Field label="Tanggal (opsional)">
                  <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Lokasi (opsional)">
                  <input
                    value={form.location}
                    onChange={(e) => set({ location: e.target.value })}
                    className={inputCls}
                    placeholder="mis. Megamall Batam"
                  />
                </Field>
              </div>

              <PhotosField
                photos={form.photos}
                max={MAX_ACTIVITY_PHOTOS}
                uploading={uploading}
                onUploadingChange={setUploading}
                onChange={(update) => setForm((prev) => ({ ...prev, photos: update(prev.photos) }))}
              />

              <div className="flex flex-wrap gap-6">
                <Checkbox label="Terbitkan di website" checked={form.isPublished} onChange={(isPublished) => set({ isPublished })} />
              </div>

              {feedback && (
                <p role="alert" className="rounded-xl border border-red-600/25 bg-red-50 px-4 py-3 text-sm text-red-900">
                  {feedback.text}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-swara-950/10 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={busy}
                  className="cursor-pointer rounded-full border border-swara-950/15 px-5 py-2.5 text-sm font-semibold text-swara-950 hover:bg-swara-950/5 disabled:opacity-60"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="cursor-pointer rounded-full bg-swara-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-swara-primary-dark disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : uploading ? "Menunggu upload..." : editingId ? "Simpan Perubahan" : "Simpan Kegiatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${className}`}>{children}</span>;
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-xs font-semibold text-swara-950/75">{label}</span>
      {children}
    </label>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-swara-primary" />
      <span>{label}</span>
    </label>
  );
}
