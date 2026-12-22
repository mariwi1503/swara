"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { formatActivityDate, type Activity } from "../_data/activities";
import { ArrowLeft, ArrowRight, Calendar, Clock, Close, MapPin, Photos } from "./icons";

const darkRing = "outline-none focus-visible:ring-2 focus-visible:ring-swara-gold-light";
const roundBtn = `grid size-11 shrink-0 place-items-center rounded-full border border-white/25 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light ${darkRing}`;

/** Tanggal, jam (bila `long`), dan lokasi kegiatan. */
function ActivityWhen({
  activity: a,
  long,
  className = "",
  iconClass = "text-swara-primary",
}: {
  activity: Activity;
  long?: boolean;
  className?: string;
  iconClass?: string;
}) {
  const item = "inline-flex items-center gap-2";
  const icon = `size-4 shrink-0 ${iconClass}`;
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-1.5 text-sm ${className}`}>
      <li className={item}>
        <Calendar className={icon} />
        {a.date ? (
          <time dateTime={a.date}>{formatActivityDate(a.date, long ? "long" : "short")}</time>
        ) : (
          <span>Tanggal menyusul</span>
        )}
      </li>
      {long && a.time && (
        <li className={item}>
          <Clock className={icon} />
          {a.time}
        </li>
      )}
      {a.location && (
        <li className={item}>
          <MapPin className={icon} />
          {a.location}
        </li>
      )}
    </ul>
  );
}

/**
 * Daftar kegiatan. Kartu langsung membuka galeri foto layar penuh: geser kiri/kanan
 * (tombol, panah keyboard, atau swipe), dengan judul, waktu, dan deskripsi di bawah foto.
 */
export default function ActivityGallery({ activities }: { activities: Activity[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState(0);
  const a = activities[active];
  const n = a.photos.length;
  const photo = a.photos[index];

  function open(i: number) {
    setActive(i);
    setIndex(0);
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    // Fokus ke dialog, bukan tombol tutup, agar tak muncul cincin fokus saat dibuka dengan klik.
    d.focus();
  }

  const step = (d: number) => n > 1 && setIndex((i) => (i + d + n) % n);

  return (
    <>
      <ul className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {activities.map((item, i) => (
          <li key={item.slug} className="reveal">
            <ActivityCard activity={item} preload={i < 2} onOpen={() => open(i)} />
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label={`Foto kegiatan: ${a.title}`}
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
        className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none flex-col items-center justify-center gap-4 bg-transparent p-4 text-white outline-none backdrop:bg-swara-950/92 backdrop:backdrop-blur-sm open:flex sm:gap-5 sm:p-8"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Tutup galeri"
          className={`absolute top-4 right-4 z-10 bg-swara-950/40 backdrop-blur-sm sm:top-6 sm:right-6 ${roundBtn}`}
        >
          <Close className="size-5" />
        </button>

        <div className="flex min-h-0 w-full max-w-6xl items-center justify-center gap-4">
          {n > 1 && (
            <button type="button" onClick={() => step(-1)} aria-label="Foto sebelumnya" className={`hidden md:grid ${roundBtn}`}>
              <ArrowLeft className="size-5" />
            </button>
          )}
          <Image
            key={`${active}-${index}`}
            src={photo.src}
            alt={photo.alt}
            placeholder="blur"
            sizes="(min-width: 1280px) 1056px, 100vw"
            className="fade-in h-auto max-h-[calc(100svh-15rem)] w-auto max-w-full min-w-0 rounded-2xl object-contain shadow-2xl shadow-black/50 sm:max-h-[calc(100svh-14rem)]"
          />
          {n > 1 && (
            <button type="button" onClick={() => step(1)} aria-label="Foto berikutnya" className={`hidden md:grid ${roundBtn}`}>
              <ArrowRight className="size-5" />
            </button>
          )}
        </div>

        <div className="w-full max-w-3xl text-center">
          <h2 className="text-lg font-bold text-balance sm:text-xl">{a.title}</h2>
          <ActivityWhen
            activity={a}
            long
            className="mt-2 justify-center text-white/70"
            iconClass="text-swara-gold-light"
          />
          <p className="mt-2 text-sm text-white/80 sm:text-base">{a.description}</p>
          <p className="mt-2 text-xs text-white/50">
            {photo.credit && (
              <>
                Foto:{" "}
                <a
                  href={photo.credit.photoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`underline-offset-2 hover:text-white hover:underline ${darkRing}`}
                >
                  {photo.credit.name}
                </a>{" "}
                / {photo.credit.source}
              </>
            )}
            {photo.credit && a.article && <span className="mx-2">·</span>}
            {a.article && (
              <Link
                href={`/articles/${a.article}`}
                className={`font-semibold text-swara-gold-light underline-offset-2 hover:underline ${darkRing}`}
              >
                Baca artikelnya
              </Link>
            )}
          </p>
        </div>

        {n > 1 && (
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => step(-1)} aria-label="Foto sebelumnya" className={`md:hidden ${roundBtn}`}>
              <ArrowLeft className="size-5" />
            </button>
            <p aria-live="polite" className="min-w-14 text-center text-sm text-white/75 tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>
            <button type="button" onClick={() => step(1)} aria-label="Foto berikutnya" className={`md:hidden ${roundBtn}`}>
              <ArrowRight className="size-5" />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

/**
 * Kartu kegiatan: foto sampul besar, dan bila ada tiga foto atau lebih, dua foto kecil di
 * sampingnya sebagai cuplikan isi galeri.
 */
function ActivityCard({ activity: a, preload, onOpen }: { activity: Activity; preload?: boolean; onOpen: () => void }) {
  const [cover, ...more] = a.photos;
  const thumbs = more.slice(0, 2);
  const mosaic = thumbs.length === 2;
  const img = "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-swara-950/10 bg-white shadow-sm shadow-swara-950/5 transition-shadow hover:shadow-xl hover:shadow-swara-950/10 has-focus-visible:ring-2 has-focus-visible:ring-swara-primary has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-swara-cream">
      <div className={`relative grid aspect-[16/10] gap-1 ${mosaic ? "grid-cols-3 grid-rows-2" : ""}`}>
        <div className={`relative overflow-hidden ${mosaic ? "col-span-2 row-span-2" : ""}`}>
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            preload={preload}
            placeholder="blur"
            sizes={mosaic ? "(min-width: 1024px) 400px, 66vw" : "(min-width: 1024px) 600px, 100vw"}
            className={img}
          />
        </div>
        {mosaic &&
          thumbs.map((p) => (
            <div key={p.src.src} className="relative overflow-hidden">
              <Image src={p.src} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 200px, 33vw" className={img} />
            </div>
          ))}
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-swara-950/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm transition-colors group-hover:bg-swara-gold group-hover:text-swara-950">
          <Photos className="size-3.5" />
          {a.photos.length === 1 ? "Lihat foto" : `${a.photos.length} foto`}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <ActivityWhen activity={a} className="text-swara-950/60" />
        <h2 className="mt-4 text-xl font-bold tracking-tight text-balance transition-colors group-hover:text-swara-primary sm:text-2xl">
          {a.title}
        </h2>
        <p className="mt-3 text-swara-950/70">{a.description}</p>
      </div>

      {/* Seluruh kartu bisa diklik; tombolnya menutupi kartu agar judul tetap berupa heading. */}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`Lihat ${a.photos.length} foto: ${a.title}`}
        className="absolute inset-0 cursor-zoom-in outline-none"
      />
    </article>
  );
}
