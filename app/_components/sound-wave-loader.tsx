"use client";

import dynamic from "next/dynamic";

// three.js cukup besar dan hanya berjalan di browser: muat terpisah, tanpa SSR.
// Selama dimuat, latar gradien CSS di hero tetap tampil.
const SoundWave = dynamic(() => import("./sound-wave"), { ssr: false });

export default function SoundWaveLoader() {
  return <SoundWave />;
}
