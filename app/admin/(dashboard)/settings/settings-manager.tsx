"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SiteSection, SiteSettings } from "@/lib/site-settings-schema";
import { sectionDefs } from "./sections";
import SettingField, { type Path } from "./setting-field";

type Draft = Record<SiteSection, Record<string, unknown>>;

/** Salin objek/array di sepanjang `path`, lalu ganti nilai di ujungnya. */
function updateIn(target: unknown, [key, ...rest]: Path, update: (prev: unknown) => unknown): unknown {
  const copy = (Array.isArray(target) ? [...target] : { ...(target as object) }) as Record<string | number, unknown>;
  copy[key] = rest.length === 0 ? update(copy[key]) : updateIn(copy[key], rest, update);
  return copy;
}

export default function SettingsManager({ initialSettings }: { initialSettings: SiteSettings }) {
  const [saved, setSaved] = useState<Draft>(initialSettings);
  const [draft, setDraft] = useState<Draft>(initialSettings);
  const [activeId, setActiveId] = useState<SiteSection>("identity");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isDirty = (id: SiteSection) => JSON.stringify(draft[id]) !== JSON.stringify(saved[id]);
  const active = sectionDefs.find((s) => s.id === activeId) ?? sectionDefs[0];
  const activeDirty = isDirty(active.id);
  const anyDirty = sectionDefs.some((s) => isDirty(s.id));

  // Ingatkan bila halaman ditutup atau dimuat ulang sebelum disimpan.
  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const { id, title } = active;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/settings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft[id]),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal menyimpan pengaturan." });
        return;
      }
      setSaved((prev) => ({ ...prev, [id]: payload.data }));
      setDraft((prev) => ({ ...prev, [id]: payload.data }));
      setFeedback({ type: "success", text: `Pengaturan ${title} tersimpan dan tampil di website.` });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-4">
      <nav aria-label="Bagian pengaturan" className="flex gap-1.5 overflow-x-auto rounded-2xl border border-swara-950/8 bg-white p-1.5 shadow-xs">
        {sectionDefs.map((s) => (
          <button
            key={s.id}
            type="button"
            disabled={saving}
            aria-current={s.id === active.id ? "true" : undefined}
            onClick={() => {
              setActiveId(s.id);
              setFeedback(null);
            }}
            className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              s.id === active.id ? "bg-swara-primary text-white" : "text-swara-950/70 hover:bg-swara-950/5"
            }`}
          >
            {s.title}
            {isDirty(s.id) && (
              <span title="Belum disimpan" className="ml-1.5 inline-block size-2 rounded-full bg-swara-gold">
                <span className="sr-only">(belum disimpan)</span>
              </span>
            )}
          </button>
        ))}
      </nav>

      <form key={active.id} onSubmit={onSubmit} className="rounded-2xl border border-swara-950/8 bg-white shadow-xs">
        <div className="border-b border-swara-950/8 px-5 py-4 sm:px-6">
          <h2 className="text-base font-bold text-swara-950">{active.title}</h2>
          <p className="mt-1 text-xs text-swara-950/60">{active.description}</p>
        </div>

        <fieldset disabled={saving} className="space-y-5 p-5 sm:p-6">
          {active.fields.map((f) => (
            <SettingField
              key={f.name}
              def={f}
              value={draft[active.id][f.name]}
              path={[active.id, f.name]}
              onChange={(path, update) => setDraft((prev) => updateIn(prev, path, update) as Draft)}
            />
          ))}
        </fieldset>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 rounded-b-2xl border-t border-swara-950/8 bg-white px-5 py-4 sm:px-6">
          {feedback ? (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={`mr-auto text-sm ${feedback.type === "error" ? "text-red-700" : "text-emerald-700"}`}
            >
              {feedback.text}
            </p>
          ) : (
            activeDirty && <p className="mr-auto text-sm text-swara-950/60">Ada perubahan yang belum disimpan.</p>
          )}
          <button
            type="button"
            disabled={saving || !activeDirty}
            onClick={() => {
              setDraft((prev) => ({ ...prev, [active.id]: saved[active.id] }));
              setFeedback(null);
            }}
            className="cursor-pointer rounded-full border border-swara-950/15 px-5 py-2.5 text-sm font-semibold text-swara-950 hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Batalkan
          </button>
          <button
            type="submit"
            disabled={saving || !activeDirty}
            className="cursor-pointer rounded-full bg-swara-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-swara-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
