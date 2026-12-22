"use client";

import { useState, type FormEvent } from "react";
import { eventTypes, org, waLink } from "../_data/site";
import { WhatsApp } from "./icons";

type MemberOption = { slug: string; name: string };

const field =
  "w-full rounded-2xl border border-swara-950/15 bg-white px-4 py-3 text-swara-950 placeholder:text-swara-950/45 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/25 focus:outline-none";
const label = "mb-2 block text-sm font-medium text-swara-950/80";

function formatDate(value: string) {
  if (!value) return "-";
  const [y, m, d] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date(y, m - 1, d));
}

export default function BookingForm({ members }: { members: MemberOption[] }) {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();

    const lines = [
      "Halo Humas SWARA, saya ingin booking/konsultasi.",
      "",
      `Nama: ${get("nama")}`,
      `Jenis acara: ${get("jenis")}`,
      `Tanggal: ${formatDate(get("tanggal"))}`,
      `Lokasi: ${get("lokasi") || "-"}`,
      `MC pilihan: ${get("mc") || "Mohon direkomendasikan"}`,
    ];
    if (get("catatan")) lines.push(`Catatan: ${get("catatan")}`);

    window.open(waLink(org.humas.phone, lines.join("\n")), "_blank", "noopener,noreferrer");
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="nama" className={label}>
          Nama Anda
        </label>
        <input id="nama" name="nama" required autoComplete="name" className={field} placeholder="Nama lengkap" />
      </div>
      <div>
        <label htmlFor="jenis" className={label}>
          Jenis acara
        </label>
        <select id="jenis" name="jenis" required defaultValue="" className={field}>
          <option value="" disabled>
            Pilih jenis acara
          </option>
          {eventTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="tanggal" className={label}>
          Tanggal acara
        </label>
        <input id="tanggal" name="tanggal" type="date" required className={field} />
      </div>
      <div>
        <label htmlFor="lokasi" className={label}>
          Lokasi
        </label>
        <input id="lokasi" name="lokasi" className={field} placeholder="Gedung / kecamatan" />
      </div>
      <div>
        <label htmlFor="mc" className={label}>
          MC pilihan <span className="font-normal text-swara-950/65">(opsional)</span>
        </label>
        <select id="mc" name="mc" defaultValue="" className={field}>
          <option value="">Bantu rekomendasikan</option>
          {members.map((m) => (
            <option key={m.slug}>{m.name}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="catatan" className={label}>
          Catatan <span className="font-normal text-swara-950/65">(opsional)</span>
        </label>
        <textarea
          id="catatan"
          name="catatan"
          rows={3}
          className={field}
          placeholder="Jumlah tamu, durasi, bahasa, konsep acara…"
        />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-swara-950/65">Pesan akan terbuka di WhatsApp, siap Anda kirim.</p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-swara-primary px-7 py-3.5 font-semibold text-white transition hover:bg-swara-primary-dark hover:-translate-y-0.5"
        >
          <WhatsApp className="h-5 w-5 text-swara-gold" />
          Kirim via WhatsApp
        </button>
      </div>
      {sent && (
        <p role="status" className="rounded-2xl bg-swara-primary/10 px-4 py-3 text-sm text-swara-primary-dark sm:col-span-2">
          WhatsApp sudah dibuka di tab baru. Jika tidak muncul, hubungi Humas di {org.humas.phone}.
        </p>
      )}
    </form>
  );
}
