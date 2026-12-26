"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { heroAudio } from "./hero-audio";
import { ArrowLeft, ArrowRight, Pause, Play } from "./icons";
import { leaveBag, markSeen, stepBag, useSpotlightBag } from "./spotlight-order";
import { useReducedMotion } from "./use-reduced-motion";

export type SpotlightMember = {
  slug: string;
  name: string;
  specialty: string;
  photo: string;
  /** Tanpa cuplikan suara, anggota tetap tampil; hanya tombol putarnya yang tidak ada. */
  audio?: string;
};

const ROTATE_MS = 6000;

type AudioGraph = { ctx: AudioContext; analyser: AnalyserNode; buffer: Float32Array<ArrayBuffer> };

/**
 * Sorotan anggota di hero: kartu foto yang bergantian, dengan tombol untuk mendengar
 * suaranya. Saat diputar, kerasnya suara diukur (Web Audio) lalu dikirim ke gelombang 3D.
 * Urutan anggota acak tanpa pengulangan sampai semua tampil (lihat `spotlight-order`).
 * Desktop: kartu potret di kolom kanan. Mobile: potret di bawah tombol.
 */
export default function HeroSpotlight({ items }: { items: SpotlightMember[] }) {
  const reduced = useReducedMotion();
  const audio = useRef<HTMLAudioElement>(null);
  const graph = useRef<AudioGraph | null>(null);
  const meter = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hold, setHold] = useState(false);

  const n = items.length;
  const anyAudio = items.some((m) => m.audio);
  const bySlug = useMemo(() => new Map(items.map((m) => [m.slug, m])), [items]);
  const slugs = useMemo(() => items.map((m) => m.slug), [items]);
  // Urutan acak dibuat di browser. Selama hidrasi (`bag` null), kartu dirender tak terlihat
  // dengan ukuran yang sama agar tata letak tidak bergeser, dan fotonya belum dimuat.
  const bag = useSpotlightBag(slugs);
  const ready = bag !== null;
  const current = (bag && bySlug.get(bag.order[bag.pos])) || items[0];
  // Foto berikutnya dimuat lebih dulu (kecuali di akhir putaran: urutan baru belum dibuat).
  const next = bag && bag.pos + 1 < n ? bySlug.get(bag.order[bag.pos + 1]) : undefined;

  function go(delta: number) {
    audio.current?.pause();
    setProgress(0);
    stepBag(delta);
  }

  // Anggota yang tampil dicatat sudah dilihat; saat meninggalkan Home, kunjungan berikutnya
  // mulai dari anggota yang belum tampil.
  useEffect(() => {
    if (bag) markSeen();
  }, [bag]);
  useEffect(() => () => leaveBag(), []);

  // Ganti otomatis, kecuali sedang diputar, disorot kursor/fokus, atau animasi dikurangi.
  useEffect(() => {
    if (!bag || reduced || playing || hold || n < 2) return;
    const id = setTimeout(() => stepBag(1), ROTATE_MS);
    return () => clearTimeout(id);
  }, [bag, reduced, playing, hold, n]);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;

    const stopMeter = () => {
      cancelAnimationFrame(meter.current);
      heroAudio.level = 0;
    };
    const startMeter = () => {
      const g = graph.current;
      if (!g) return;
      const tick = () => {
        g.analyser.getFloatTimeDomainData(g.buffer);
        let sum = 0;
        for (const v of g.buffer) sum += v * v;
        // RMS ucapan biasanya 0,02–0,2: diperkuat agar gelombang terlihat jelas bereaksi.
        heroAudio.level = Math.min(1, Math.sqrt(sum / g.buffer.length) * 5);
        meter.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const onPlay = () => {
      setPlaying(true);
      startMeter();
    };
    const onPause = () => {
      setPlaying(false);
      stopMeter();
    };
    const onEnded = () => {
      onPause();
      setProgress(0);
    };
    const onTime = () => setProgress(el.duration ? el.currentTime / el.duration : 0);

    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    el.addEventListener("timeupdate", onTime);
    return () => {
      el.pause();
      stopMeter();
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("timeupdate", onTime);
    };
  }, []);

  // Tutup AudioContext saat komponen dilepas.
  useEffect(
    () => () => {
      void graph.current?.ctx.close();
      graph.current = null;
    },
    [],
  );

  async function toggle() {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    // AudioContext hanya boleh dibuat setelah interaksi pengguna. Satu <audio> hanya bisa
    // disambungkan sekali, jadi grafiknya dibuat sekali dan dipakai untuk semua anggota.
    if (!graph.current) {
      try {
        const ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        ctx.createMediaElementSource(el).connect(analyser);
        analyser.connect(ctx.destination);
        graph.current = { ctx, analyser, buffer: new Float32Array(analyser.fftSize) };
      } catch {
        // Tanpa Web Audio suara tetap diputar; gelombang saja yang tidak bereaksi.
      }
    }
    await graph.current?.ctx.resume();
    await el.play().catch(() => undefined);
  }

  const playLabel = playing ? `Jeda suara ${current.name}` : `Putar suara ${current.name}`;
  const PlayIcon = playing ? Pause : Play;

  return (
    <div
      role="group"
      className="relative"
      aria-roledescription="carousel"
      aria-label="Sorotan anggota SWARA"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      {/* Desktop: kartu potret */}
      {/* Lebar kartu ikut tinggi layar, supaya foto + nama + kontrol selalu muat di layar
          laptop (768–800px) tanpa hero melebihi viewport. */}
      <div className="hidden lg:mr-12 lg:block xl:mr-20 2xl:mr-8 lg:w-[clamp(280px,calc((100svh_-_355px)_*_0.8),340px)] xl:w-[clamp(280px,calc((100svh_-_355px)_*_0.8),380px)]">
        <div key={current.slug} className={`relative ${ready ? "fade-in" : "invisible"}`}>
          {/* Foto tanpa latar, di lapisan atas gelombang suara. Hanya ujung bawah foto
              yang dipudarkan agar garis potongnya tidak terlihat; badan tetap pekat
              sehingga gelombang tidak tembus terlihat di depan sosok MC. */}
          <div className="relative z-10 aspect-[4/5] [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)]">
            {ready && (
              <Image
                src={current.photo}
                alt={`Foto ${current.name}`}
                fill
                unoptimized={current.photo.startsWith("/api/uploads/")}
                loading="eager"
                sizes="380px"
                className="object-cover object-top drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
              />
            )}
            {/* Acuan gelombang 3D, setinggi dada: seperti pada logo, dua gugus gelombang
                mengapit sosok MC (di logo mengapit tulisan SWARA). Ukurannya relatif ke
                lebar foto: celah = 0,33×, panjang tiap gugus = 0,8×. */}
            <span
              aria-hidden
              data-wave-anchor
              data-wave-gap="0.33"
              data-wave-span="0.8"
              className="absolute inset-x-0 top-[74%]"
            />
          </div>
          <div className="relative z-20 -mt-16 px-1 [text-shadow:0_2px_16px_rgba(10,35,40,0.9)]">
            <p className="text-xs font-semibold tracking-[0.2em] text-swara-aqua uppercase">Anggota SWARA</p>
            <p className="mt-2 text-2xl leading-tight font-bold">{current.name}</p>
            <p className="mt-1 text-sm text-white/75">{current.specialty}</p>
            {/* Bila sebagian anggota punya suara, tempatnya tetap disisakan agar tinggi kartu tidak berubah-ubah. */}
            <div className={`mt-5 items-center gap-4 ${anyAudio ? "flex" : "hidden"} ${current.audio ? "" : "invisible"}`}>
              <button
                type="button"
                onClick={toggle}
                aria-label={playLabel}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-swara-gold text-swara-950 shadow-lg shadow-black/30 transition-transform hover:scale-105"
              >
                <PlayIcon className={`h-5 w-5 ${playing ? "" : "ml-0.5"}`} />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{playing ? "Sedang diputar…" : "Dengarkan suaranya"}</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-swara-gold" style={{ width: `${progress * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`mt-5 flex items-center justify-between text-sm ${ready ? "" : "invisible"}`}>
          <Link
            href={`/mc/${current.slug}`}
            className="font-semibold text-white/80 transition-colors hover:text-swara-gold"
          >
            Lihat profil <span aria-hidden>→</span>
          </Link>
          <div className={`items-center gap-3 text-white/70 ${n > 1 ? "flex" : "hidden"}`}>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Anggota sebelumnya"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 transition-colors hover:border-swara-gold hover:text-swara-gold"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="w-14 text-center tabular-nums">
              {(bag?.pos ?? 0) + 1} / {n}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Anggota berikutnya"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 transition-colors hover:border-swara-gold hover:text-swara-gold"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & tablet: potret MC sebagai titik fokus, diapit gelombang seperti logo.
          Tinggi foto mengikuti sisa tinggi layar agar nama & tombol putar tetap terlihat
          tanpa scroll. */}
      <div className="sm:mx-auto sm:max-w-sm lg:hidden">
        <div key={current.slug} className={ready ? "fade-in" : "invisible"}>
          <div className="relative z-10 mx-auto aspect-[4/5] h-[clamp(200px,calc(100svh_-_530px),380px)] sm:h-[clamp(220px,calc(100svh_-_690px),380px)] [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)]">
            {ready && (
              <Image
                src={current.photo}
                alt={`Foto ${current.name}`}
                fill
                unoptimized={current.photo.startsWith("/api/uploads/")}
                sizes="300px"
                className="object-cover object-top"
              />
            )}
            <span
              aria-hidden
              data-wave-anchor
              data-wave-gap="0.3"
              data-wave-span="0.6"
              className="absolute inset-x-0 top-[64%]"
            />
          </div>
          <div className="relative z-20 -mt-12 flex min-h-12 items-center gap-3 [text-shadow:0_2px_16px_rgba(10,35,40,0.9)]">
            <Link href={`/mc/${current.slug}`} className="min-w-0 flex-1">
              <span className="block truncate text-lg leading-tight font-bold">{current.name}</span>
              <span className="mt-0.5 block truncate text-sm text-white/70">
                {current.specialty} · <span className="text-swara-gold">Lihat profil →</span>
              </span>
            </Link>
            {current.audio && (
              <button
                type="button"
                onClick={toggle}
                aria-label={playLabel}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-swara-gold text-swara-950 shadow-lg shadow-black/30"
              >
                <PlayIcon className={`h-5 w-5 ${playing ? "" : "ml-0.5"}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Anggota berikutnya"
              hidden={n < 2}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 bg-swara-950/40 text-white/80 backdrop-blur-sm"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className={`mt-3 h-0.5 overflow-hidden rounded-full bg-white/10 ${anyAudio ? "" : "hidden"}`}>
          <div className="h-full bg-swara-gold" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      {/* Muat foto berikutnya lebih dulu agar pergantian kartu tidak berkedip. */}
      {next && (
        <div hidden>
          <Image
            src={next.photo}
            alt=""
            width={380}
            height={475}
            unoptimized={next.photo.startsWith("/api/uploads/")}
            loading="eager"
            sizes="380px"
          />
        </div>
      )}

      <audio ref={audio} src={ready ? current.audio : undefined} preload="none" />
    </div>
  );
}
