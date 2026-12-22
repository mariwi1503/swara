"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, WaveMark } from "./icons";
import { useReducedMotion } from "./use-reduced-motion";

export type Advisor = { name: string; role: string; photo: StaticImageData; quote: string };

/**
 * Pembina & penasehat: satu kartu penuh per orang (foto besar + kutipan), digeser
 * kiri-kanan. Memakai scroll-snap bawaan browser, jadi swipe di ponsel, trackpad, dan
 * tombol panah semuanya bekerja tanpa pustaka tambahan.
 */
export default function AdvisorsCarousel({ people }: { people: Advisor[] }) {
  const track = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const n = people.length;

  function goTo(i: number) {
    const el = track.current;
    if (!el) return;
    const index = (i + n) % n; // dari kartu terakhir kembali ke kartu pertama, dan sebaliknya
    el.scrollTo({ left: index * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  }

  function onScroll() {
    const el = track.current;
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Pembina & penasehat SWARA" className="reveal">
      <ul
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {people.map((p, i) => (
          <li
            key={p.name}
            aria-roledescription="slide"
            aria-label={`${i + 1} dari ${n}: ${p.name}`}
            className="w-full shrink-0 snap-start snap-always"
          >
            {/* Kartu teal gelap (warna hero) di atas section teal: kontras jelas, emas menonjol. */}
            <figure className="relative grid h-full gap-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-swara-950 to-swara-900 p-4 ring-1 ring-white/10 sm:p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center md:gap-10 lg:gap-14 lg:p-8">
              <WaveMark
                aria-hidden
                className="pointer-events-none absolute -right-10 -bottom-14 h-64 w-64 text-swara-primary/25"
              />
              <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-[#3b3b3d] shadow-xl shadow-black/30 sm:aspect-[4/3] md:aspect-[4/5]">
                <Image
                  src={p.photo}
                  alt={`Foto ${p.name}`}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1280px) 460px, (min-width: 768px) 38vw, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative px-2 pb-4 md:px-0 md:pb-0">
                <span aria-hidden className="block font-serif text-6xl leading-[0.6] text-swara-gold sm:text-7xl">
                  “
                </span>
                <blockquote className="mt-3 font-serif text-xl leading-snug text-white italic sm:mt-4 sm:text-2xl md:text-3xl lg:text-[2.1rem] lg:leading-snug">
                  {p.quote}
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-5 sm:mt-8 sm:pt-6">
                  <p className="text-lg font-semibold">{p.name}</p>
                  <p className="mt-0.5 text-sm text-swara-aqua">{p.role}</p>
                </figcaption>
              </div>
            </figure>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {people.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Tampilkan ${p.name}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all ${i === active ? "w-8 bg-swara-gold" : "w-2 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-3 text-white/90">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Pembina sebelumnya"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/30 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="w-14 text-center text-sm tabular-nums" aria-live="polite">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Pembina berikutnya"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/30 transition-colors hover:border-swara-gold-light hover:text-swara-gold-light"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
