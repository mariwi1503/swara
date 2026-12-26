"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { photoThumbUrl } from "@/app/_data/activity-types";
import type { AdminPhoto } from "./admin-activity";

const smallBtn =
  "cursor-pointer rounded-lg border border-swara-950/12 bg-white px-2 py-1 text-xs font-semibold text-swara-950/75 transition hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40";

/** Foto album: upload beberapa sekaligus, atur urutan, beri deskripsi. Foto pertama menjadi sampul. */
export default function PhotosField({
  photos,
  max,
  uploading,
  onUploadingChange,
  onChange,
}: {
  photos: AdminPhoto[];
  max: number;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  onChange: (update: (prev: AdminPhoto[]) => AdminPhoto[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const room = max - photos.length;
    const failed = files.length > room ? [`Maksimal ${max} foto per album; ${files.length - room} foto dilewati.`] : [];
    const queue = files.slice(0, room);
    onUploadingChange(true);
    setErrors([]);

    // Satu per satu, agar urutan foto sama dengan urutan file yang dipilih.
    for (const [i, file] of queue.entries()) {
      setProgress(`Meng-upload ${i + 1} dari ${queue.length}...`);
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "activities");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload?.data?.url) {
          failed.push(`${file.name}: ${payload?.error || "gagal di-upload."}`);
          continue;
        }
        const url: string = payload.data.url;
        onChange((prev) => [...prev, { url, alt: "" }]);
      } catch {
        failed.push(`${file.name}: tidak dapat terhubung ke server.`);
      }
    }

    setErrors(failed);
    setProgress("");
    onUploadingChange(false);
  }

  function move(from: number, to: number) {
    onChange((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1.5 text-xs font-semibold text-swara-950/75">
        Foto * ({photos.length}/{max})
      </legend>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={onFiles}
        aria-label="Pilih foto kegiatan"
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading || photos.length >= max}
        onClick={() => inputRef.current?.click()}
        className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-swara-950/20 bg-swara-cream/40 px-4 py-6 text-center transition hover:border-swara-primary/50 hover:bg-swara-cream/70 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="text-xs font-semibold text-swara-primary">{progress || "+ Pilih foto (bisa beberapa sekaligus)"}</span>
        <span className="mt-1 text-[11px] text-swara-950/55">PNG, JPG, WebP · Maks. 5 MB per foto</span>
      </button>

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-xs text-red-600">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      {photos.length > 0 && (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.url} className="overflow-hidden rounded-xl border border-swara-950/10 bg-white">
              <div className="relative aspect-[16/10] bg-swara-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoThumbUrl(p.url)} alt={p.alt || `Foto ${i + 1}`} loading="lazy" className="h-full w-full object-contain" />
                {i === 0 && (
                  <span className="absolute top-2 left-2 rounded-full bg-swara-gold px-2 py-0.5 text-[10px] font-semibold text-swara-950">
                    Sampul
                  </span>
                )}
              </div>
              <div className="space-y-2 p-2.5">
                <input
                  value={p.alt}
                  maxLength={300}
                  onChange={(e) => {
                    const alt = e.target.value;
                    onChange((prev) => prev.map((x, j) => (j === i ? { ...x, alt } : x)));
                  }}
                  aria-label={`Deskripsi foto ${i + 1}`}
                  placeholder="Deskripsi foto (opsional)"
                  className="w-full rounded-lg border border-swara-950/15 px-2.5 py-1.5 text-xs text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none"
                />
                <div className="flex items-center gap-1">
                  <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Majukan foto ${i + 1}`} className={smallBtn}>
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={i === photos.length - 1}
                    onClick={() => move(i, i + 1)}
                    aria-label={`Mundurkan foto ${i + 1}`}
                    className={smallBtn}
                  >
                    →
                  </button>
                  {i > 0 && (
                    <button type="button" onClick={() => move(i, 0)} aria-label={`Jadikan foto ${i + 1} sampul`} className={smallBtn}>
                      Jadikan sampul
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onChange((prev) => prev.filter((_, j) => j !== i))}
                    aria-label={`Hapus foto ${i + 1}`}
                    className="ml-auto cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </fieldset>
  );
}
