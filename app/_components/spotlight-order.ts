"use client";

import { useSyncExternalStore } from "react";

/**
 * Urutan acak sorotan anggota di hero ("shuffle bag"):
 * - Urutan diacak, lalu diputar sampai habis: anggota yang sudah tampil tidak tampil lagi
 *   sebelum semua anggota lain tampil.
 * - Setelah habis, diacak ulang; anggota pertama di putaran baru tidak sama dengan yang
 *   terakhir tampil, jadi tidak ada foto yang muncul dua kali berturut-turut.
 * - Disimpan di localStorage, supaya aturan itu tetap berlaku saat pengunjung kembali ke
 *   Home atau memuat ulang halaman (tidak selalu mulai dari anggota yang sama).
 */

export type Bag = {
  /** Urutan slug anggota untuk putaran ini. */
  order: string[];
  /** Posisi anggota yang sedang tampil di `order`. */
  pos: number;
  /** Anggota di `pos` sudah benar-benar ditampilkan ke pengunjung. */
  seen: boolean;
};

const KEY = "swara:hero-spotlight";

let bag: Bag | null = null;
const listeners = new Set<() => void>();

function shuffle(slugs: string[], avoidFirst?: string): string[] {
  const out = [...slugs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (avoidFirst && out.length > 1 && out[0] === avoidFirst) {
    const j = 1 + Math.floor(Math.random() * (out.length - 1));
    [out[0], out[j]] = [out[j], out[0]];
  }
  return out;
}

function advance(b: Bag, delta: number): Bag {
  const n = b.order.length;
  const pos = b.pos + delta;
  if (pos >= n) return { order: shuffle(b.order, b.order[b.pos]), pos: 0, seen: false };
  if (pos < 0) return { ...b, pos: n - 1, seen: false };
  return { ...b, pos, seen: false };
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(bag));
  } catch {
    // Mode privat / penyimpanan penuh: urutan tetap acak, hanya tidak diingat.
  }
}

function load(slugs: string[]): Bag {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Bag> | null;
    const order = raw?.order;
    const pos = raw?.pos;
    const same =
      Array.isArray(order) &&
      order.length === slugs.length &&
      slugs.every((s) => order.includes(s)) &&
      Number.isInteger(pos) &&
      (pos as number) >= 0 &&
      (pos as number) < order.length;
    if (same) {
      const restored: Bag = { order, pos: pos as number, seen: raw?.seen === true };
      // Anggota yang terakhir dilihat sudah tampil: mulai dari anggota berikutnya.
      return restored.seen ? advance(restored, 1) : restored;
    }
  } catch {
    // Data rusak atau tidak bisa dibaca: buat urutan baru.
  }
  // Data anggota berubah atau kunjungan pertama: urutan baru.
  return { order: shuffle(slugs), pos: 0, seen: false };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Pindah ke anggota berikutnya (+1) atau sebelumnya (-1) dalam urutan acak. */
export function stepBag(delta: number) {
  if (!bag) return;
  bag = advance(bag, delta);
  save();
  for (const l of listeners) l();
}

/** Tandai anggota yang sedang tampil sudah dilihat (dipanggil setelah tampil di layar). */
export function markSeen() {
  if (!bag || bag.seen) return;
  // Diubah di tempat: tidak perlu render ulang, hanya perlu diingat.
  bag.seen = true;
  save();
}

/** Saat pengunjung meninggalkan Home: kunjungan berikutnya mulai dari anggota baru. */
export function leaveBag() {
  if (!bag?.seen) return;
  bag = advance(bag, 1);
  save();
}

/**
 * Urutan acak untuk daftar slug ini. `null` saat render di server & hidrasi pertama
 * (pengacakan hanya terjadi di browser), lalu berisi urutan sesudahnya.
 */
export function useSpotlightBag(slugs: string[]): Bag | null {
  return useSyncExternalStore(
    subscribe,
    () => (bag ??= load(slugs)),
    () => null,
  );
}
