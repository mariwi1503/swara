"use client";

import { useEffect, useEffectEvent } from "react";

export type ToastMessage = { type: "success" | "error"; text: string };

const SUCCESS_MS = 2500;

/** Pesan di tengah layar. Pesan sukses hilang sendiri; pesan error tetap sampai ditutup agar sempat dibaca. */
export default function Toast({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (message?.type !== "success") return;
    const id = setTimeout(() => close(), SUCCESS_MS);
    return () => clearTimeout(id);
  }, [message]);

  if (!message) return null;
  const success = message.type === "success";

  return (
    // Lapisan luar tidak menangkap klik, jadi halaman tetap bisa dipakai selama toast tampil.
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        role={success ? "status" : "alert"}
        className="fade-in pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-swara-950/10 bg-white px-5 py-4 text-sm font-medium text-swara-950 shadow-2xl"
      >
        <span
          aria-hidden
          className={`grid size-8 shrink-0 place-items-center rounded-full text-white ${success ? "bg-emerald-600" : "bg-red-600"}`}
        >
          {success ? "✓" : "!"}
        </span>
        <span className="min-w-0 break-words">{message.text}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan"
          className="shrink-0 cursor-pointer p-1 text-xs text-swara-950/55 hover:text-swara-950"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
