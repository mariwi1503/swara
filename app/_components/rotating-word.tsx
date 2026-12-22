"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/** Kata pertama ("momen") yang dirender server, jadi judul untuk mesin pencari tetap utuh. */
const WORDS = ["momen", "pernikahan", "seminar", "gala dinner", "talk show", "pelantikan", "festival"];
const INTERVAL_MS = 2600;

/** Kata miring emas di judul hero yang berganti-ganti jenis acara. */
export default function RotatingWord() {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setTick((t) => t + 1), INTERVAL_MS);
    return () => clearInterval(id);
  }, [reduced]);

  return (
    <em className="block font-serif font-normal text-swara-gold">
      {/* key baru = animasi masuk diputar ulang; render pertama tanpa animasi agar langsung terbaca. */}
      <span key={tick} className={`inline-block ${tick > 0 ? "rise-in" : ""}`}>
        {WORDS[tick % WORDS.length]}
      </span>
    </em>
  );
}
