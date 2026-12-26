"use client";

import { useRef, useState, type ChangeEvent } from "react";

type MediaUploadFieldProps = {
  label: string;
  folder: "members" | "articles" | "site" | "audio";
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
  allowManualUrl?: boolean;
  placeholder?: string;
};

export default function MediaUploadField({
  label,
  folder,
  value,
  onChange,
  required = false,
  allowManualUrl = false,
  placeholder,
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAudio = folder === "audio";
  const accept = isAudio ? "audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav" : "image/png,image/jpeg,image/webp";

  async function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload?.error || "Gagal meng-upload file.");
        return;
      }

      if (payload?.data?.url) {
        onChange(payload.data.url);
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-swara-950/75">
          {label}
          {required ? " *" : ""}
        </label>
        <div className="flex items-center gap-2">
          {!required && value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="cursor-pointer text-xs text-red-600 hover:underline"
            >
              Hapus
            </button>
          )}
          {(allowManualUrl || value) && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer rounded-lg border border-swara-primary/30 bg-swara-primary/8 px-3 py-1 text-xs font-semibold text-swara-primary transition hover:bg-swara-primary/15 disabled:opacity-60"
            >
              {uploading
                ? "Meng-upload..."
                : value
                  ? isAudio
                    ? "Ganti Audio"
                    : "Ganti Gambar"
                  : isAudio
                    ? "Upload Audio"
                    : "Upload Gambar"}
            </button>
          )}
        </div>
      </div>

      <input ref={inputRef} type="file" accept={accept} onChange={onFileChange} className="hidden" />

      {allowManualUrl && (
        <input
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? (isAudio ? "/api/uploads/audio/..." : `/api/uploads/${folder}/...`)}
          className="w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2 text-xs text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none"
        />
      )}

      {!allowManualUrl && !value && (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-swara-950/20 bg-swara-cream/40 px-4 py-6 text-center transition hover:border-swara-primary/50 hover:bg-swara-cream/70 disabled:opacity-60"
        >
          <span className="text-xs font-semibold text-swara-primary">
            {uploading ? "Meng-upload..." : isAudio ? "Pilih file audio untuk di-upload" : "Pilih file gambar untuk di-upload"}
          </span>
          <span className="mt-1 text-[11px] text-swara-950/55">
            {isAudio ? "MP3, M4A, OGG, WAV · Maks. 10 MB" : "PNG, JPG, WebP · Maks. 5 MB"}
          </span>
        </button>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {value && !isAudio && (
        <div className="overflow-hidden rounded-xl border border-swara-950/10 bg-swara-cream/50 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Pratinjau gambar"
            className="h-32 w-full rounded-lg object-contain"
          />
        </div>
      )}

      {value && isAudio && (
        <audio controls src={value} className="h-9 w-full">
          Browser Anda tidak mendukung pemutar audio.
        </audio>
      )}
    </div>
  );
}
