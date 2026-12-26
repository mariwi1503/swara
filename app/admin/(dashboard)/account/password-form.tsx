"use client";

import { useState, type FormEvent } from "react";

const MIN_LENGTH = 8;
const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

const fields = [
  { name: "currentPassword", label: "Password saat ini", autoComplete: "current-password" },
  { name: "newPassword", label: "Password baru", autoComplete: "new-password", hint: `Minimal ${MIN_LENGTH} karakter.` },
  { name: "confirmPassword", label: "Ulangi password baru", autoComplete: "new-password" },
] as const;

export default function PasswordForm({ email }: { email: string }) {
  const [form, setForm] = useState(emptyForm);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setFeedback({ type: "error", text: "Ulangi password baru dengan isi yang sama." });
      return;
    }
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: payload?.error || "Gagal mengganti password." });
        return;
      }
      setForm(emptyForm);
      setVisible(false);
      setFeedback({ type: "success", text: "Password diganti. Perangkat lain otomatis keluar." });
    } catch {
      setFeedback({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl rounded-2xl border border-swara-950/8 bg-white shadow-xs">
      <div className="border-b border-swara-950/8 px-5 py-4 sm:px-6">
        <h2 className="text-base font-bold text-swara-950">Ganti password</h2>
        <p className="mt-1 text-xs text-swara-950/60">
          Untuk akun {email}. Setelah diganti, perangkat lain yang sedang login akan keluar.
        </p>
      </div>

      <fieldset disabled={saving} className="space-y-5 p-5 sm:p-6">
        {/* Agar pengelola password memperbarui akun yang tepat. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        {fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-1.5 block text-xs font-semibold text-swara-950/75">
              {f.label}
            </label>
            <input
              id={f.name}
              name={f.name}
              type={visible ? "text" : "password"}
              required
              minLength={f.name === "newPassword" ? MIN_LENGTH : undefined}
              autoComplete={f.autoComplete}
              aria-describedby={"hint" in f ? `${f.name}-hint` : undefined}
              value={form[f.name]}
              onChange={(e) => {
                const { value } = e.target;
                setForm((prev) => ({ ...prev, [f.name]: value }));
              }}
              className="w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2.5 text-sm text-swara-950 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none"
            />
            {"hint" in f && (
              <p id={`${f.name}-hint`} className="mt-1 text-[11px] text-swara-950/55">
                {f.hint}
              </p>
            )}
          </div>
        ))}
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-swara-950/75">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="size-4 accent-swara-primary"
          />
          Tampilkan password
        </label>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-swara-950/8 px-5 py-4 sm:px-6">
        {feedback && (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mr-auto text-sm ${feedback.type === "error" ? "text-red-700" : "text-emerald-700"}`}
          >
            {feedback.text}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-full bg-swara-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-swara-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? "Menyimpan..." : "Ganti password"}
        </button>
      </div>
    </form>
  );
}
