"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { formatActivityDate, type Activity } from "../_data/activities";
import { ArrowLeft, ArrowRight, Calendar, Clock, Close, MapPin, Photos } from "./icons";

const darkRing = "outline-none focus-visible:ring-2 focus-visible:ring-swara-gold-light";
const roundBtn = `absolute z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-swara-950/50 backdrop-blur-sm transition-colors hover:border-swara-gold-light hover:text-swara-gold-light ${darkRing}`;

/**
 * Galeri: grid album foto. Kartu membuka foto satu layar penuh; geser dengan tombol, titik,
 * panah keyboard, atau swipe. Judul, waktu, dan deskripsi tampil di atas gradasi di bawah foto.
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
      <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {activities.map((item, i) => (
          <li key={item.slug} className="reveal">
            <AlbumCard activity={item} preload={i < 4} onOpen={() => open(i)} />
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label={`Galeri: ${a.title}`}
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
        className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none overflow-hidden bg-swara-950 text-white outline-none"
      >
        <Image
          key={`${active}-${index}`}
          src={photo.src}
          alt={photo.alt}
          fill
          placeholder="blur"
          sizes="100vw"
          className="fade-in object-contain"
        />

        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Tutup galeri"
          className={`top-4 right-4 sm:top-6 sm:right-6 ${roundBtn}`}
        >
          <Close className="size-5" />
        </button>

        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Foto sebelumnya"
              className={`top-1/2 left-4 -translate-y-1/2 md:left-8 md:size-14 ${roundBtn}`}
            >
              <ArrowLeft className="size-5 md:size-6" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Foto berikutnya"
              className={`top-1/2 right-4 -translate-y-1/2 md:right-8 md:size-14 ${roundBtn}`}
            >
              <ArrowRight className="size-5 md:size-6" />
            </button>
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-swara-950 via-swara-950/85 to-transparent px-6 pt-24 pb-6 text-center md:px-12">
          <div className="pointer-events-auto mx-auto max-w-3xl">
            <h2 className="text-lg font-bold text-balance text-swara-gold-light sm:text-xl">{a.title}</h2>
            <AlbumWhen activity={a} />
            <p className="mt-2 text-sm text-white/80">{a.description}</p>
            {(photo.credit || a.article) && (
              <p className="mt-2 text-xs text-white/60">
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
            )}
            {n > 1 && (
              <>
                <p aria-live="polite" className="sr-only">
                  Foto {index + 1} dari {n}
                </p>
                <div className="mt-2 flex justify-center">
                  {a.photos.map((p, i) => (
                    <button
                      key={p.src.src}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Foto ${i + 1}`}
                      aria-current={i === index ? "true" : undefined}
                      className={`group/dot rounded-full px-1.5 py-3 ${darkRing}`}
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          i === index ? "w-10 bg-swara-gold" : "w-2 bg-white/40 group-hover/dot:bg-white/70"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Tanggal, jam, dan lokasi, tampil di bawah judul saat foto dibuka. */
function AlbumWhen({ activity: a }: { activity: Activity }) {
  const item = "inline-flex items-center gap-2";
  const icon = "size-4 shrink-0 text-swara-gold-light";
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm text-white/70">
      <li className={item}>
        <Calendar className={icon} />
        {a.date ? <time dateTime={a.date}>{formatActivityDate(a.date, "long")}</time> : <span>Tanggal menyusul</span>}
      </li>
      {a.time && (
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

/** Kartu album: foto sampul memenuhi kartu, judul dan jumlah foto di atas gradasi gelap. */
function AlbumCard({ activity: a, preload, onOpen }: { activity: Activity; preload?: boolean; onOpen: () => void }) {
  const cover = a.photos[0];
  return (
    <article className="group relative h-52 overflow-hidden rounded-3xl bg-swara-950 shadow-sm shadow-swara-950/5 transition-shadow hover:shadow-xl hover:shadow-swara-950/20 has-focus-visible:ring-2 has-focus-visible:ring-swara-primary has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-swara-cream sm:h-60 md:h-75">
      <Image
        src={cover.src}
        alt={cover.alt}
        fill
        preload={preload}
        placeholder="blur"
        // Foto lanskap dipotong ke kartu tegak, jadi gambar yang diminta lebih lebar dari kartunya.
        sizes="(min-width: 1024px) 450px, (min-width: 768px) 50vw, 80vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-swara-950/95 via-swara-950/40 to-transparent p-4 md:p-6">
        <h2 className="line-clamp-4 text-sm leading-snug font-bold text-white transition-colors group-hover:text-swara-gold-light md:text-base">
          {a.title}
        </h2>
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-swara-gold-light">
          <Photos className="size-3.5" />
          {a.photos.length} foto
        </p>
      </div>

      {/* Seluruh kartu bisa diklik; tombolnya menutupi kartu agar judul tetap berupa heading. */}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`Lihat ${a.photos.length} foto: ${a.title}`}
        className="absolute inset-0 cursor-pointer outline-none"
      />
    </article>
  );
}
