"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Share } from "@/app/_components/icons";
import { shareLink } from "@/app/_components/share-link";
import { memberShareData } from "@/app/_data/members";
import { cleanPhoneInput, phoneInputProps } from "@/lib/phone";
import Toast, { type ToastMessage } from "../../_components/toast";
import MediaUploadField from "../../_components/media-upload-field";

export type AdminMemberCategoryRow = {
  id: number;
  slug: string;
  name: string;
  memberCount: number;
};

export type AdminSkillRow = {
  id: number;
  slug: string;
  name: string;
  memberCount: number;
};

export type AdminMemberRow = {
  id: number;
  slug: string;
  name: string;
  credential: string;
  specialty: string;
  allEvent: boolean;
  categoryIds: number[];
  skillIds: number[];
  tagline: string;
  phone: string;
  instagram: string;
  photoUrl: string;
  audioUrl: string;
  isActive: boolean;
  sortOrder: number;
};

type FormState = Omit<AdminMemberRow, "id" | "slug">;

const emptyForm: FormState = {
  name: "",
  credential: "",
  specialty: "",
  allEvent: false,
  categoryIds: [],
  skillIds: [],
  tagline: "Elegance in Words, Excellence in Performance",
  phone: "",
  instagram: "",
  photoUrl: "",
  audioUrl: "",
  isActive: true,
  sortOrder: 0,
};

const inputCls =
  "w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2.5 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none";

export default function MembersManager({
  initialMembers,
  initialCategories,
  initialSkills,
}: {
  initialMembers: AdminMemberRow[];
  initialCategories: AdminMemberCategoryRow[];
  initialSkills: AdminSkillRow[];
}) {
  const [members, setMembers] = useState<AdminMemberRow[]>(initialMembers);
  const [categories, setCategories] = useState<AdminMemberCategoryRow[]>(initialCategories);
  const [skills, setSkills] = useState<AdminSkillRow[]>(initialSkills);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [skillFilter, setSkillFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<"order_asc" | "name_asc" | "name_desc" | "newest" | "active_first">("order_asc");
  const [detailMember, setDetailMember] = useState<AdminMemberRow | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<ToastMessage | null>(null);

  // State modal Kelola Kategori
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [catSaving, setCatSaving] = useState(false);
  const [catFeedback, setCatFeedback] = useState<ToastMessage | null>(null);

  // State modal Kelola Skill
  const [newSkillName, setNewSkillName] = useState("");
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [editingSkillName, setEditingSkillName] = useState("");
  const [skillSaving, setSkillSaving] = useState(false);
  const [skillFeedback, setSkillFeedback] = useState<ToastMessage | null>(null);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const defaultMcSkill = skills.find((s) => s.slug === "mc");

  const filtered = members
    .filter((m) => {
      if (categoryFilter === "all_event" && !m.allEvent) return false;
      if (categoryFilter && categoryFilter !== "all_event") {
        const catId = Number(categoryFilter);
        if (!m.categoryIds.includes(catId)) return false;
      }
      if (skillFilter) {
        const skillId = Number(skillFilter);
        if (!m.skillIds.includes(skillId)) return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.specialty.toLowerCase().includes(q) ||
        m.instagram.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name, "id");
        case "name_desc":
          return b.name.localeCompare(a.name, "id");
        case "newest":
          return b.id - a.id;
        case "active_first":
          if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
          return a.sortOrder - b.sortOrder || a.id - b.id;
        default:
          return a.sortOrder - b.sortOrder || a.id - b.id;
      }
    });

  function openCreate() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      sortOrder: members.length + 1,
      skillIds: defaultMcSkill ? [defaultMcSkill.id] : [],
    });
    setFeedback(null);
    setModalOpen(true);
  }

  function openEdit(m: AdminMemberRow) {
    setEditingId(m.id);
    setForm({
      name: m.name,
      credential: m.credential,
      specialty: m.specialty,
      allEvent: m.allEvent,
      categoryIds: m.categoryIds,
      skillIds: m.skillIds,
      tagline: m.tagline,
      phone: m.phone,
      instagram: m.instagram,
      photoUrl: m.photoUrl,
      audioUrl: m.audioUrl,
      isActive: m.isActive,
      sortOrder: m.sortOrder,
    });
    setFeedback(null);
    setModalOpen(true);
  }

  function openCategoryModal() {
    setNewCatName("");
    setEditingCatId(null);
    setCatFeedback(null);
    setCatModalOpen(true);
  }

  function openSkillModal() {
    setNewSkillName("");
    setEditingSkillId(null);
    setSkillFeedback(null);
    setSkillModalOpen(true);
  }

  function toggleCategory(catId: number) {
    setForm((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(catId)
        ? prev.categoryIds.filter((id) => id !== catId)
        : [...prev.categoryIds, catId],
    }));
  }

  function toggleSkill(skillId: number) {
    setForm((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(skillId)
        ? prev.skillIds.filter((id) => id !== skillId)
        : [...prev.skillIds, skillId],
    }));
  }

  // ───── Category handlers ─────

  async function onCreateCategory(e: FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCatSaving(true);
    setCatFeedback(null);

    try {
      const res = await fetch("/api/admin/member-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName.trim() }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCatFeedback({ type: "error", text: payload?.error || "Gagal menambah kategori." });
        return;
      }
      const row = payload.data;
      const added: AdminMemberCategoryRow = {
        id: row.id,
        slug: row.slug,
        name: row.name,
        memberCount: row._count?.members ?? 0,
      };
      setCategories((prev) => [...prev, added].sort((a, b) => a.id - b.id));
      setNewCatName("");
      setCatFeedback({ type: "success", text: `Kategori "${added.name}" berhasil ditambahkan.` });
    } catch {
      setCatFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setCatSaving(false);
    }
  }

  function startEditCategory(cat: AdminMemberCategoryRow) {
    setEditingCatId(cat.id);
    setEditingCatName(cat.name);
    setCatFeedback(null);
  }

  async function onUpdateCategory(catId: number) {
    if (!editingCatName.trim()) return;
    setCatSaving(true);
    setCatFeedback(null);

    try {
      const res = await fetch(`/api/admin/member-categories/${catId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingCatName.trim() }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCatFeedback({ type: "error", text: payload?.error || "Gagal memperbarui kategori." });
        return;
      }
      const row = payload.data;
      const updated: AdminMemberCategoryRow = {
        id: row.id,
        slug: row.slug,
        name: row.name,
        memberCount: row._count?.members ?? 0,
      };
      setCategories((prev) => prev.map((c) => (c.id === catId ? updated : c)));
      setEditingCatId(null);
      setCatFeedback({ type: "success", text: `Kategori "${updated.name}" berhasil diperbarui.` });
    } catch {
      setCatFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setCatSaving(false);
    }
  }

  async function onDeleteCategory(cat: AdminMemberCategoryRow) {
    if (
      !window.confirm(
        `Hapus kategori "${cat.name}"? Kategori ini akan dilepas dari ${cat.memberCount} anggota terkait.`,
      )
    ) {
      return;
    }
    setCatSaving(true);
    setCatFeedback(null);

    try {
      const res = await fetch(`/api/admin/member-categories/${cat.id}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCatFeedback({ type: "error", text: payload?.error || "Gagal menghapus kategori." });
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setMembers((prev) => prev.map((m) => ({ ...m, categoryIds: m.categoryIds.filter((id) => id !== cat.id) })));
      setCatFeedback({ type: "success", text: `Kategori "${cat.name}" berhasil dihapus.` });
    } catch {
      setCatFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setCatSaving(false);
    }
  }

  // ───── Skill handlers ─────

  async function onCreateSkill(e: FormEvent) {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setSkillSaving(true);
    setSkillFeedback(null);

    try {
      const res = await fetch("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSkillName.trim() }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSkillFeedback({ type: "error", text: payload?.error || "Gagal menambah skill." });
        return;
      }
      const row = payload.data;
      const added: AdminSkillRow = {
        id: row.id,
        slug: row.slug,
        name: row.name,
        memberCount: row._count?.members ?? 0,
      };
      setSkills((prev) => [...prev, added].sort((a, b) => a.id - b.id));
      setNewSkillName("");
      setSkillFeedback({ type: "success", text: `Skill "${added.name}" berhasil ditambahkan.` });
    } catch {
      setSkillFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSkillSaving(false);
    }
  }

  function startEditSkill(skill: AdminSkillRow) {
    setEditingSkillId(skill.id);
    setEditingSkillName(skill.name);
    setSkillFeedback(null);
  }

  async function onUpdateSkill(skillId: number) {
    if (!editingSkillName.trim()) return;
    setSkillSaving(true);
    setSkillFeedback(null);

    try {
      const res = await fetch(`/api/admin/skills/${skillId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingSkillName.trim() }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSkillFeedback({ type: "error", text: payload?.error || "Gagal memperbarui skill." });
        return;
      }
      const row = payload.data;
      const updated: AdminSkillRow = {
        id: row.id,
        slug: row.slug,
        name: row.name,
        memberCount: row._count?.members ?? 0,
      };
      setSkills((prev) => prev.map((s) => (s.id === skillId ? updated : s)));
      setEditingSkillId(null);
      setSkillFeedback({ type: "success", text: `Skill "${updated.name}" berhasil diperbarui.` });
    } catch {
      setSkillFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSkillSaving(false);
    }
  }

  async function onDeleteSkill(skill: AdminSkillRow) {
    if (!window.confirm(`Hapus skill "${skill.name}"? Skill ini akan dilepas dari ${skill.memberCount} anggota terkait.`)) {
      return;
    }
    setSkillSaving(true);
    setSkillFeedback(null);

    try {
      const res = await fetch(`/api/admin/skills/${skill.id}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSkillFeedback({ type: "error", text: payload?.error || "Gagal menghapus skill." });
        return;
      }
      setSkills((prev) => prev.filter((s) => s.id !== skill.id));
      setMembers((prev) => prev.map((m) => ({ ...m, skillIds: m.skillIds.filter((id) => id !== skill.id) })));
      setSkillFeedback({ type: "success", text: `Skill "${skill.name}" berhasil dihapus.` });
    } catch {
      setSkillFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSkillSaving(false);
    }
  }

  // ───── Member handlers ─────

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.photoUrl) {
      setFeedback({ type: "error", text: "Foto anggota wajib di-upload terlebih dahulu." });
      return;
    }
    setSaving(true);
    setFeedback(null);

    try {
      const url = editingId ? `/api/admin/members/${editingId}` : "/api/admin/members";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menyimpan data anggota." });
        return;
      }

      const row = payload.data;
      const mapped: AdminMemberRow = {
        id: row.id,
        slug: row.slug,
        name: row.name,
        credential: row.credential ?? "",
        specialty: row.specialty,
        allEvent: row.allEvent,
        categoryIds: Array.isArray(row.categories) ? row.categories.map((c: { id: number }) => c.id) : [],
        skillIds: Array.isArray(row.skills) ? row.skills.map((s: { id: number }) => s.id) : [],
        tagline: row.tagline,
        phone: row.phone,
        instagram: row.instagram ?? "",
        photoUrl: row.photoUrl,
        audioUrl: row.audioUrl ?? "",
        isActive: row.isActive,
        sortOrder: row.sortOrder,
      };

      setMembers((prev) => {
        const next = editingId ? prev.map((m) => (m.id === editingId ? mapped : m)) : [...prev, mapped];
        return next.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      });
      setModalOpen(false);
      setFeedback({
        type: "success",
        text: editingId ? `Anggota "${mapped.name}" berhasil diperbarui.` : `Anggota "${mapped.name}" berhasil ditambahkan.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  async function onShareMember(m: AdminMemberRow) {
    const data = memberShareData(m, window.location.origin);
    if ((await shareLink(data)) === "copied") {
      setFeedback({ type: "success", text: `Tautan profil "${m.name}" disalin.` });
    }
  }

  async function onDelete(m: AdminMemberRow) {
    if (!window.confirm(`Hapus anggota "${m.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    setDeletingId(m.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/members/${m.id}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menghapus anggota." });
        return;
      }
      setMembers((prev) => prev.filter((item) => item.id !== m.id));
      if (detailMember?.id === m.id) setDetailMember(null);
      setFeedback({ type: "success", text: `Anggota "${m.name}" berhasil dihapus.` });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Toast message={modalOpen ? null : feedback} onClose={() => setFeedback(null)} />

      {/* Toolbar bar above table card (reference style) */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari anggota..."
              className="w-full rounded-xl border border-swara-950/12 bg-white py-2 pr-3.5 pl-10 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter berdasarkan kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
          >
            <option value="">Filter: Semua kategori</option>
            <option value="all_event">All Event</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter berdasarkan skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
          >
            <option value="">Filter: Semua skill</option>
            {skills.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Urutkan anggota"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-sm text-swara-950/85 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/15 focus:outline-none"
          >
            <option value="order_asc">Urutkan: Tampil</option>
            <option value="name_asc">Nama (A → Z)</option>
            <option value="name_desc">Nama (Z → A)</option>
            <option value="newest">Terbaru</option>
            <option value="active_first">Aktif dulu</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCategoryModal}
            className="cursor-pointer rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-xs font-semibold text-swara-950/80 transition hover:bg-swara-950/5"
          >
            Kategori ({categories.length})
          </button>
          <button
            type="button"
            onClick={openSkillModal}
            className="cursor-pointer rounded-xl border border-swara-950/12 bg-white px-3.5 py-2 text-xs font-semibold text-swara-950/80 transition hover:bg-swara-950/5"
          >
            Skill ({skills.length})
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="cursor-pointer rounded-xl bg-swara-primary px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-swara-primary-dark"
          >
            + Tambah Anggota
          </button>
        </div>
      </div>

      {/* Crisp White Table Card */}
      <div className="overflow-hidden rounded-2xl border border-swara-950/8 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-swara-950/8 bg-white text-xs font-medium text-swara-950/50">
              <tr>
                <th className="px-5 py-3.5">Anggota</th>
                <th className="px-5 py-3.5">Spesialisasi</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Kontak</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-swara-950/6">
              {filtered.map((m) => (
                <tr
                  key={m.id}
                  tabIndex={0}
                  onClick={() => setDetailMember(m)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDetailMember(m);
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-swara-primary/[0.03] focus-visible:bg-swara-primary/[0.05] focus-visible:outline-none"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.photoUrl}
                        alt={m.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-1 ring-swara-950/10"
                      />
                      <span className="font-semibold text-swara-950">
                        {m.name}
                        {m.credential ? `, ${m.credential}` : ""}
                      </span>
                    </div>
                  </td>
                  <td className="max-w-xs px-5 py-3.5">
                    <p className="truncate text-swara-950/80">{m.specialty}</p>
                  </td>
                  <td className="max-w-xs px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {m.allEvent ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                          All Event
                        </span>
                      ) : m.categoryIds.length > 0 ? (
                        m.categoryIds.map((catId) => {
                          const cat = categoryMap.get(catId);
                          if (!cat) return null;
                          return (
                            <span
                              key={`cat-${cat.id}`}
                              className="rounded-full bg-swara-primary/8 px-2.5 py-0.5 text-[11px] font-medium text-swara-primary"
                            >
                              {cat.name}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-xs text-swara-950/40">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm whitespace-nowrap text-swara-950/75">
                    {m.phone}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium ${m.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                    >
                      {m.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td
                    className="px-5 py-3.5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onShareMember(m)}
                        aria-label={`Bagikan profil ${m.name}`}
                        title="Bagikan profil"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-swara-950/55 transition hover:bg-swara-primary/10 hover:text-swara-primary"
                      >
                        <Share className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(m)}
                        disabled={deletingId === m.id}
                        aria-label={`Hapus ${m.name}`}
                        title="Hapus anggota"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500/80 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-swara-950/50">
                    Tidak ada anggota yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-swara-950/6 bg-white px-5 py-3 text-xs text-swara-950/50">
          Menampilkan {filtered.length} dari {members.length} anggota
        </div>
      </div>

      {/* Modal Detail Anggota */}
      {detailMember && (
        <div
          onClick={() => setDetailMember(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[85vh] w-[94vw] max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl lg:w-[70vw]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-swara-950/8 px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-swara-primary uppercase">Detail Anggota</p>
                <h2 className="mt-1 text-2xl font-bold text-swara-950 sm:text-3xl">
                  {detailMember.name}
                  {detailMember.credential ? `, ${detailMember.credential}` : ""}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailMember(null)}
                aria-label="Tutup detail anggota"
                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-swara-950/60 transition hover:bg-swara-950/5 hover:text-swara-950"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto p-6 sm:p-8 md:grid-cols-2 md:overflow-hidden lg:gap-8">
              <div className="relative min-h-[340px] overflow-hidden rounded-2xl portrait-bg shadow-sm md:h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={detailMember.photoUrl}
                  alt={`Foto ${detailMember.name}`}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="space-y-5 text-sm md:overflow-y-auto md:pr-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${detailMember.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}
                  >
                    {detailMember.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                  <span className="rounded-full bg-swara-950/5 px-3 py-1 text-xs text-swara-950/70">
                    Urutan #{detailMember.sortOrder}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-swara-950/50 uppercase">Spesialisasi</p>
                  <p className="mt-1 text-base font-semibold text-swara-950">{detailMember.specialty}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-swara-950/50 uppercase">Tagline</p>
                  <p className="mt-1 font-serif text-base text-swara-950/80 italic">“{detailMember.tagline}”</p>
                </div>

                <div className="grid gap-4 rounded-2xl border border-swara-950/8 bg-[#f7f8fa] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-swara-950/50 uppercase">Telepon / WhatsApp</p>
                    <p className="mt-1 font-semibold text-swara-950">{detailMember.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-swara-950/50 uppercase">Instagram</p>
                    <p className="mt-1 font-semibold text-swara-950">
                      {detailMember.instagram ? `@${detailMember.instagram}` : "—"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-swara-950/50 uppercase">Keahlian / Skill</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {detailMember.skillIds.length > 0 ? (
                        detailMember.skillIds.map((skillId) => {
                          const skill = skillMap.get(skillId);
                          if (!skill) return null;
                          return (
                            <span
                              key={skill.id}
                              className="rounded-full bg-swara-950/8 px-3 py-1 text-xs font-semibold text-swara-950"
                            >
                              {skill.name}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-xs text-swara-950/50">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-swara-950/50 uppercase">Kategori Acara</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {detailMember.allEvent ? (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          All Event
                        </span>
                      ) : detailMember.categoryIds.length > 0 ? (
                        detailMember.categoryIds.map((catId) => {
                          const cat = categoryMap.get(catId);
                          if (!cat) return null;
                          return (
                            <span
                              key={cat.id}
                              className="rounded-full bg-swara-primary/10 px-3 py-1 text-xs font-semibold text-swara-primary"
                            >
                              {cat.name}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-xs text-swara-950/50">—</span>
                      )}
                    </div>
                  </div>
                </div>

                {detailMember.audioUrl && (
                  <div>
                    <p className="text-xs font-semibold text-swara-950/50 uppercase">Cuplikan Suara</p>
                    <audio controls src={detailMember.audioUrl} className="mt-2 h-10 w-full">
                      Browser Anda tidak mendukung pemutar audio.
                    </audio>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-swara-950/8 bg-[#f7f8fa] px-6 py-4 sm:px-8">
              <Link
                href={`/mc/${detailMember.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-swara-primary hover:underline"
              >
                Lihat halaman publik (/mc/{detailMember.slug}) ↗
              </Link>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = detailMember;
                    setDetailMember(null);
                    openEdit(target);
                  }}
                  className="cursor-pointer rounded-xl bg-swara-primary px-5 py-2 text-xs font-semibold text-white hover:bg-swara-primary-dark"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(detailMember)}
                  disabled={deletingId === detailMember.id}
                  className="cursor-pointer rounded-xl border border-red-600/25 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setDetailMember(null)}
                  className="cursor-pointer rounded-xl border border-swara-950/15 bg-white px-4 py-2 text-xs font-semibold text-swara-950 hover:bg-swara-950/5"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Kelola Kategori */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Kelola Kategori Acara</h2>
                <p className="mt-0.5 text-xs text-swara-950/60">
                  Kategori di sini otomatis tampil sebagai tombol filter di halaman publik /members.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-sm text-swara-950/60 hover:bg-swara-950/5"
              >
                ✕
              </button>
            </div>

            {catFeedback && (
              <p
                role="status"
                className={`mt-4 rounded-xl border px-4 py-2.5 text-sm ${catFeedback.type === "success"
                  ? "border-emerald-600/25 bg-emerald-50 text-emerald-900"
                  : "border-red-600/25 bg-red-50 text-red-900"
                  }`}
              >
                {catFeedback.text}
              </p>
            )}

            <form onSubmit={onCreateCategory} className="mt-5 flex flex-col gap-2 sm:flex-row">
              <input
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nama kategori baru (mis. Religi)"
                className={`${inputCls} flex-1`}
              />
              <button
                type="submit"
                disabled={catSaving}
                className="cursor-pointer rounded-xl bg-swara-primary px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-swara-primary-dark disabled:opacity-60"
              >
                + Tambah
              </button>
            </form>

            <ul className="mt-5 divide-y divide-swara-950/10 rounded-2xl border border-swara-950/10">
              {categories.map((cat) => (
                <li key={cat.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  {editingCatId === cat.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        className={`${inputCls} min-w-[160px] flex-1`}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateCategory(cat.id)}
                        disabled={catSaving}
                        className="cursor-pointer rounded-lg bg-swara-primary px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCatId(null)}
                        className="cursor-pointer rounded-lg border border-swara-950/15 px-3 py-1.5 text-xs font-semibold text-swara-950"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm font-semibold text-swara-950">{cat.name}</p>
                        <p className="text-xs text-swara-950/55">{cat.memberCount} anggota</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="cursor-pointer rounded-lg border border-swara-950/15 px-3 py-1.5 text-xs font-semibold text-swara-950 hover:bg-swara-950/5"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(cat)}
                          disabled={catSaving}
                          className="cursor-pointer rounded-lg border border-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
              {categories.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-swara-950/55">Belum ada kategori.</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Modal Kelola Skill */}
      {skillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Kelola Skill / Keahlian</h2>
                <p className="mt-0.5 text-xs text-swara-950/60">
                  Semua anggota baru otomatis mendapat skill bawaan MC. Tambahkan keahlian lain seperti MUA, EO, dll.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSkillModalOpen(false)}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-sm text-swara-950/60 hover:bg-swara-950/5"
              >
                ✕
              </button>
            </div>

            {skillFeedback && (
              <p
                role="status"
                className={`mt-4 rounded-xl border px-4 py-2.5 text-sm ${skillFeedback.type === "success"
                  ? "border-emerald-600/25 bg-emerald-50 text-emerald-900"
                  : "border-red-600/25 bg-red-50 text-red-900"
                  }`}
              >
                {skillFeedback.text}
              </p>
            )}

            <form onSubmit={onCreateSkill} className="mt-5 flex flex-col gap-2 sm:flex-row">
              <input
                required
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Nama skill baru (mis. MUA, EO, Moderator)"
                className={`${inputCls} flex-1`}
              />
              <button
                type="submit"
                disabled={skillSaving}
                className="cursor-pointer rounded-xl bg-swara-primary px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-swara-primary-dark disabled:opacity-60"
              >
                + Tambah
              </button>
            </form>

            <ul className="mt-5 divide-y divide-swara-950/10 rounded-2xl border border-swara-950/10">
              {skills.map((skill) => (
                <li key={skill.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  {editingSkillId === skill.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        value={editingSkillName}
                        onChange={(e) => setEditingSkillName(e.target.value)}
                        className={`${inputCls} min-w-[160px] flex-1`}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateSkill(skill.id)}
                        disabled={skillSaving}
                        className="cursor-pointer rounded-lg bg-swara-primary px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSkillId(null)}
                        className="cursor-pointer rounded-lg border border-swara-950/15 px-3 py-1.5 text-xs font-semibold text-swara-950"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="flex items-center gap-2 text-sm font-semibold text-swara-950">
                          {skill.name}
                          {skill.slug === "mc" && (
                            <span className="rounded-full bg-swara-gold/25 px-2 py-0.5 text-[10px] font-semibold text-swara-gold-deep uppercase">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-swara-950/55">{skill.memberCount} anggota</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditSkill(skill)}
                          className="cursor-pointer rounded-lg border border-swara-950/15 px-3 py-1.5 text-xs font-semibold text-swara-950 hover:bg-swara-950/5"
                        >
                          Edit
                        </button>
                        {skill.slug !== "mc" && (
                          <button
                            type="button"
                            onClick={() => onDeleteSkill(skill)}
                            disabled={skillSaving}
                            className="cursor-pointer rounded-lg border border-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </li>
              ))}
              {skills.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-swara-950/55">Belum ada skill.</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Anggota */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-swara-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingId ? "Edit Anggota" : "Tambah Anggota"}</h2>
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

            <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Nama Lengkap *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className={inputCls}
                  placeholder="Contoh: Maharani Purba"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Gelar (opsional)</label>
                <input
                  value={form.credential}
                  onChange={(e) => setForm((prev) => ({ ...prev, credential: e.target.value }))}
                  className={inputCls}
                  placeholder="S.Psi / C.Mc"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Urutan Tampil</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))}
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Spesialisasi *</label>
                <input
                  required
                  value={form.specialty}
                  onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                  className={inputCls}
                  placeholder="Wedding • Corporate • Formal"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Tagline</label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Telepon / WhatsApp *</label>
                <input
                  required
                  {...phoneInputProps}
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: cleanPhoneInput(e.target.value) }))}
                  className={inputCls}
                  placeholder="0812 3456 7890"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-swara-950/75">Instagram tanpa @ (opsional)</label>
                <input
                  value={form.instagram}
                  onChange={(e) => setForm((prev) => ({ ...prev, instagram: e.target.value }))}
                  className={inputCls}
                  placeholder="swarakotabatam"
                />
              </div>

              <MediaUploadField
                label="Foto Anggota"
                folder="members"
                required
                value={form.photoUrl}
                onChange={(url) => setForm((prev) => ({ ...prev, photoUrl: url }))}
              />

              <MediaUploadField
                label="Cuplikan Suara / Audio (opsional)"
                folder="audio"
                value={form.audioUrl}
                onChange={(url) => setForm((prev) => ({ ...prev, audioUrl: url }))}
              />

              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-semibold text-swara-950/75">Keahlian / Skill (default: MC)</p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => {
                    const checked = form.skillIds.includes(skill.id);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => toggleSkill(skill.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${checked
                          ? "border-swara-950 bg-swara-950 text-white"
                          : "border-swara-950/15 bg-white text-swara-950/75 hover:bg-swara-950/5"
                          }`}
                      >
                        {skill.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-semibold text-swara-950/75">Kategori Acara</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const checked = form.categoryIds.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${checked
                          ? "border-swara-primary bg-swara-primary text-white"
                          : "border-swara-950/15 bg-white text-swara-950/75 hover:bg-swara-950/5"
                          }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.allEvent}
                    onChange={(e) => setForm((prev) => ({ ...prev, allEvent: e.target.checked }))}
                    className="h-4 w-4 accent-swara-primary"
                  />
                  <span>All Event (tampil di semua filter)</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                    className="h-4 w-4 accent-swara-primary"
                  />
                  <span>Aktif di website publik</span>
                </label>
              </div>

              <div className="mt-2 flex justify-end gap-3 border-t border-swara-950/10 pt-5 sm:col-span-2">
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
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Anggota"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
