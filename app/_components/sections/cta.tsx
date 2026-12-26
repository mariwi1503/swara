import Link from "next/link";
import { getSiteSettings } from "@/lib/content";
import { humasAdviceLink } from "../../_data/site";
import { WaveMark, WhatsApp } from "../icons";

/**
 * Ajakan penutup halaman: kartu emas (sama dengan kartu Gabung) agar aksi utama selalu
 * dikenali dengan warna yang sama. `tone` mengikuti latar section sebelumnya, supaya kartu
 * terlihat sebagai penutup section itu, bukan pita warna baru.
 */
export default async function Cta({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { contact } = await getSiteSettings();

  return (
    <section className={`px-6 pb-24 lg:px-10 lg:pb-32 ${tone === "light" ? "bg-swara-cream" : "bg-swara-primary"}`}>
      <div className="reveal relative mx-auto flex max-w-7xl flex-col gap-8 overflow-hidden rounded-[2rem] bg-swara-gold px-8 py-12 text-swara-950 sm:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-14">
        <WaveMark aria-hidden className="absolute -right-8 -bottom-12 h-56 w-56 text-swara-950/[0.06]" />
        <div className="relative max-w-2xl">
          <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
            Siap menghadirkan <em className="font-serif font-normal">suara</em> terbaik untuk acara Anda?
          </h2>
          <p className="mt-4 text-swara-950/75">
            Pilih sendiri dari daftar anggota dan hubungi MC-nya langsung, atau minta saran {contact.humasLabel} untuk mencarikan yang paling cocok.
          </p>
        </div>
        {/* Kolom sama lebar: kedua tombol selebar label terpanjang. */}
        <div className="relative shrink-0 grid gap-3 sm:w-fit sm:auto-cols-fr sm:grid-flow-col">
          <Link
            href="/members"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-swara-950 px-7 py-3.5 font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            Cari MC <span aria-hidden className="text-swara-gold">→</span>
          </Link>
          <a
            href={humasAdviceLink(contact)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-swara-950/25 px-7 py-3.5 font-semibold transition-colors hover:bg-swara-950/10"
          >
            <WhatsApp className="h-5 w-5" />
            Minta Saran Humas
          </a>
        </div>
      </div>
    </section>
  );
}
