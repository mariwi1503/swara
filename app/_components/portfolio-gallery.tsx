"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { gallery, org, portofolio, waLink, type GalleryKey, type PortfolioItem } from "../_data/site";
import { ArrowLeft, ArrowRight, Close, Expand, WhatsApp } from "./icons";

const order: GalleryKey[] = ["pelantikan", "talenta", "oneDay"];

const tile: Record<GalleryKey, { className: string; imageClass: string; sizes: string }> = {
  pelantikan: { className: "min-h-80 md:row-span-2", imageClass: "object-cover", sizes: "(min-width: 768px) 33vw, 100vw" },
  talenta: { className: "min-h-64 md:col-span-2", imageClass: "object-cover object-top", sizes: "(min-width: 768px) 66vw, 100vw" },
  oneDay: { className: "min-h-64", imageClass: "object-cover", sizes: "(min-width: 768px) 33vw, 100vw" },
};

const darkRing = "outline-none focus-visible:ring-2 focus-visible:ring-swara-gold-light";
const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-swara-primary focus-visible:ring-offset-2 focus-visible:ring-offset-swara-cream";

/**
 * Grid foto kegiatan + daftar portofolio. Foto dibuka di galeri layar penuh (foto utuh,
 * tanpa potongan grid); daftar kegiatan menuju halaman atau WhatsApp Humas yang relevan.
 */
export default function PortfolioGallery({ className = "" }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const n = order.length;
  const current = gallery[order[index]];

  function open(key: GalleryKey) {
    setIndex(order.indexOf(key));
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    // Fokus ke dialog, bukan tombol tutup, agar tak muncul cincin fokus saat dibuka dengan klik.
    // Panah kiri/kanan langsung berfungsi; Tab tetap menuju tombol-tombol di dalamnya.
    d.focus();
  }

  const step = (d: number) => setIndex((i) => (i + d + n) % n);

  return (
    <>
      <div className={`grid gap-4 md:grid-cols-3 md:grid-rows-2 lg:gap-6 ${className}`}>
        {order.map((key) => {
          const g = gallery[key];
          const t = tile[key];
          return (
            <figure key={key} className={`reveal relative overflow-hidden rounded-3xl ${t.className}`}>
              <button
                type="button"
                onClick={() => open(key)}
                aria-haspopup="dialog"
                aria-label={`Lihat foto: ${g.caption}`}
                className={`group absolute inset-0 cursor-zoom-in rounded-3xl ${focusRing}`}
              >
                <Image
                  src={g.image}
                  alt={g.alt}
                  fill
                  placeholder="blur"
                  sizes={t.sizes}
                  className={`${t.imageClass} transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none`}
                />
                <span className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-swara-950/55 text-white backdrop-blur-sm transition-colors group-hover:bg-swara-gold group-hover:text-swara-950">
                  <Expand className="size-4.5" />
                </span>
              </button>
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-swara-primary-dark to-transparent p-5 pt-16 text-sm text-white">
                {g.caption}
              </figcaption>
            </figure>
          );
        })}

        <ul className="reveal flex flex-col justify-center gap-1 rounded-3xl border border-swara-950/10 bg-white p-3 shadow-sm shadow-swara-950/5">
          {portofolio.map((p) => (
            <li key={p.title} className="border-b border-swara-950/10 last:border-0">
              <PortfolioLink item={p} onGallery={open}>
                <span className="min-w-0">
                  <span className="block font-semibold">{p.title}</span>
                  <span className="block text-sm text-swara-950/65">{p.detail}</span>
                </span>
              </PortfolioLink>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label={`Galeri foto: ${current.caption}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
        className="fixed inset-0 m-0 h-svh outline-none max-h-none w-full max-w-none flex-col items-center justify-center gap-4 bg-transparent p-4 text-white backdrop:bg-swara-950/92 backdrop:backdrop-blur-sm open:flex sm:p-8"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Tutup galeri"
          className={`absolute top-4 right-4 grid size-11 place-items-center rounded-full border border-white/25 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light sm:top-6 sm:right-6 ${darkRing}`}
        >
          <Close className="size-5" />
        </button>

        <figure className="flex min-h-0 max-w-6xl flex-col items-center gap-4">
          <Image
            key={order[index]}
            src={current.full}
            alt={current.alt}
            placeholder="blur"
            sizes="(min-width: 1280px) 1152px, 100vw"
            className="fade-in h-auto max-h-[calc(100svh-11rem)] w-auto max-w-full rounded-2xl object-contain shadow-2xl shadow-black/50"
          />
          <figcaption className="text-center text-sm text-white/80 sm:text-base">{current.caption}</figcaption>
        </figure>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Foto sebelumnya"
            className={`grid size-11 place-items-center rounded-full border border-white/25 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light ${darkRing}`}
          >
            <ArrowLeft className="size-5" />
          </button>
          <p aria-live="polite" className="min-w-14 text-center text-sm tabular-nums text-white/75">
            {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </p>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Foto berikutnya"
            className={`grid size-11 place-items-center rounded-full border border-white/25 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light ${darkRing}`}
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
      </dialog>
    </>
  );
}

function PortfolioLink({
  item,
  onGallery,
  children,
}: {
  item: PortfolioItem;
  onGallery: (key: GalleryKey) => void;
  children: ReactNode;
}) {
  const cls = `group flex w-full items-center justify-between gap-4 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-swara-cream ${focusRing}`;
  const icon = (Icon: typeof ArrowRight, label: string) => (
    <span
      title={label}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-swara-primary/10 text-swara-primary transition-colors group-hover:bg-swara-primary group-hover:text-white"
    >
      <Icon className="size-4" />
    </span>
  );

  if ("gallery" in item) {
    return (
      <button type="button" onClick={() => onGallery(item.gallery)} aria-haspopup="dialog" className={cls}>
        {children}
        {icon(Expand, "Lihat foto")}
      </button>
    );
  }
  if ("href" in item) {
    return (
      <Link href={item.href} className={cls}>
        {children}
        {icon(ArrowRight, "Lihat layanan")}
      </Link>
    );
  }
  return (
    <a href={waLink(org.humas.phone, item.wa)} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
      {icon(WhatsApp, "Tanya Humas via WhatsApp")}
      <span className="sr-only">(WhatsApp, tab baru)</span>
    </a>
  );
}
