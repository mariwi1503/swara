"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "./icons";

const BARS = 28;
// Tinggi batang statis (pola gelombang suara), dalam persen bulat. Dibulatkan agar atribut
// style dari server sama persis dengan yang dibaca browser (browser memotong desimal panjang).
const heights = Array.from({ length: BARS }, (_, i) =>
  Math.round(30 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45))),
);

export default function VoiceSample({ src, name }: { src: string; name: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const onTime = () => setProgress(el.duration ? el.currentTime / el.duration : 0);
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnd);
    el.addEventListener("pause", onPause);
    el.addEventListener("play", onPlay);
    return () => {
      el.pause(); // hentikan saat halaman disembunyikan (Activity) atau ditinggalkan
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnd);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("play", onPlay);
    };
  }, []);

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  }

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 pr-5">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Jeda cuplikan suara ${name}` : `Putar cuplikan suara ${name}`}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-swara-gold text-swara-950 transition-transform hover:scale-105"
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">Dengar suaranya</p>
        <div aria-hidden className="mt-2 flex h-6 items-center gap-[3px]">
          {heights.map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`w-full max-w-1 rounded-full transition-colors duration-150 ${
                i / BARS < progress ? "bg-swara-gold" : "bg-white/25"
              } ${playing ? "motion-safe:animate-pulse" : ""}`}
            />
          ))}
        </div>
      </div>
      <audio ref={audio} src={src} preload="none" />
    </div>
  );
}
