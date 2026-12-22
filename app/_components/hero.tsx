import Link from "next/link";
import { members } from "../_data/members";
import { credentials } from "../_data/site";
import HeroSpotlight, { type SpotlightMember } from "./hero-spotlight";
import RotatingWord from "./rotating-word";
import SoundWaveLoader from "./sound-wave-loader";

// Hanya anggota yang punya cuplikan suara yang tampil di sorotan hero.
const spotlight: SpotlightMember[] = members.flatMap((m) =>
  m.audio ? [{ slug: m.slug, name: m.name, specialty: m.specialty, photo: m.photo, audio: m.audio }] : [],
);

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-swara-950 text-white">
      {/* Latar statis: tampil sebelum/ tanpa WebGL */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_70%_55%_at_70%_60%,#1d5c66_0%,transparent_70%),radial-gradient(ellipse_50%_40%_at_15%_20%,#14424a_0%,transparent_70%)]"
      />
      <div className="absolute inset-0 -z-10">
        <SoundWaveLoader />
      </div>
      {/* Scrim agar teks tetap terbaca di atas partikel */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-swara-950/85 via-swara-950/30 to-transparent lg:bg-gradient-to-r lg:from-swara-950/90 lg:via-swara-950/30 lg:to-transparent"
      />

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-start gap-7 px-6 pt-22 pb-6 sm:content-center sm:gap-10 sm:pt-28 sm:pb-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:content-center lg:items-center lg:gap-16 lg:px-10 lg:pt-26 lg:pb-8">
        <div className="max-w-2xl">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-swara-aqua uppercase sm:mb-6 sm:tracking-[0.25em]">
            <span className="h-px w-6 bg-swara-aqua/60 sm:w-10" />
            {/* Versi pendek di ponsel agar muat satu baris. */}
            <span className="sm:hidden">Pembawa Acara · Kota Batam</span>
            <span className="hidden sm:inline">Solidaritas Pembawa Acara · Kota Batam</span>
          </p>
          <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl lg:text-[clamp(3.25rem,min(5.6vw,8svh),4.5rem)]">
            Setiap <RotatingWord />
            layak punya suara terbaik.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:mt-6 sm:text-lg">
            {/* Di ponsel cukup kalimat kedua, agar potret MC mendapat ruang sebagai fokus. */}
            <span className="hidden sm:inline">
              SWARA adalah wadah resmi pembawa acara, MUA, dan wedding organizer Kota Batam.{" "}
            </span>
            Kami menghadirkan MC profesional untuk wedding, acara korporat, protokoler, hingga
            talk show.
          </p>
          {/* Dua kolom sama lebar: kedua tombol selebar label terpanjang. */}
          <div className="mt-6 grid w-fit auto-cols-fr grid-flow-col gap-3 sm:mt-10">
            <Link
              href="/members"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-swara-gold px-5 py-3 text-sm font-semibold text-swara-950 sm:px-6 sm:text-[15px] transition-transform hover:-translate-y-0.5"
            >
              Cari MC
              <span aria-hidden className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
            <Link
              href="/join"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-5 py-3 text-sm font-semibold whitespace-nowrap text-white sm:px-6 sm:text-[15px] backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Gabung SWARA
            </Link>
          </div>
        </div>
        <HeroSpotlight items={spotlight} />
      </div>

      <div className="relative bg-swara-primary">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 px-6 py-5 sm:grid-cols-3 sm:gap-4 lg:px-10">
          {credentials.map((c) => (
            <div key={c.title} className="flex items-center gap-3">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-swara-gold" />
              <p className="text-sm leading-snug">
                <span className="font-semibold text-white">{c.title}</span>
                <span className="block text-white/85">{c.detail}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
