import Link from "next/link";
import { WaveMark } from "./_components/icons";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center bg-swara-950 px-6 pt-32 pb-24 text-center text-white">
      <div>
        <WaveMark className="mx-auto h-12 w-12 text-swara-gold" />
        <h1 className="mt-6 text-4xl font-bold sm:text-5xl">Halaman tidak ditemukan</h1>
        <p className="mt-4 text-white/60">Suara yang Anda cari belum terdengar di sini.</p>
        <div className="mt-8 grid gap-3 sm:w-fit sm:auto-cols-fr sm:grid-flow-col sm:mx-auto">
          <Link href="/" className="inline-flex items-center justify-center rounded-full bg-swara-gold px-7 py-3.5 font-semibold text-swara-950">
            Ke beranda
          </Link>
          <Link href="/members" className="inline-flex items-center justify-center rounded-full border border-white/20 px-7 py-3.5 font-semibold">
            Lihat anggota SWARA
          </Link>
        </div>
      </div>
    </main>
  );
}
