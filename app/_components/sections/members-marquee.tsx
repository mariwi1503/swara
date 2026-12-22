import Link from "next/link";
import { members } from "../../_data/members";
import { ArrowRight } from "../icons";
import MemberCard from "../member-card";
import SectionHeading from "../section-heading";

/**
 * Barisan kartu anggota yang berjalan terus di beranda. Murni CSS (lihat `.marquee` di
 * globals.css): berhenti saat disorot atau difokus, dan menjadi baris yang bisa digeser biasa
 * bila pengunjung meminta animasi dikurangi.
 */
export default function MembersMarquee() {
  return (
    <section className="bg-swara-cream pb-24 text-swara-950 lg:pb-32">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 sm:flex-row sm:items-end sm:justify-between lg:px-10">
        <SectionHeading
          tone="light"
          eyebrow="Anggota"
          title={
            <>
              Kenali <em className="font-serif font-normal text-swara-gold-deep">suara</em> kami.
            </>
          }
          intro={`${members.length} MC anggota SWARA siap membawakan acara Anda, dari wedding hingga acara resmi.`}
        />
        <Link
          href="/members"
          className="reveal group inline-flex shrink-0 items-center gap-2 font-semibold text-swara-primary transition-colors hover:text-swara-primary-dark"
        >
          Lihat semua anggota
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="marquee reveal mt-10 lg:mt-12">
        <div className="marquee-track">
          <MemberRow />
          {/* Salinan kedua agar putaran menyambung tanpa jeda; disembunyikan dari pembaca layar dan Tab. */}
          <MemberRow duplicate />
        </div>
      </div>
    </section>
  );
}

function MemberRow({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className={`flex ${duplicate ? "marquee-dup" : ""}`} aria-hidden={duplicate || undefined} inert={duplicate}>
      {members.map((m) => (
        <li key={m.slug} className="marquee-item w-56 shrink-0 pr-4 sm:w-64 lg:w-72 lg:pr-6">
          <MemberCard member={m} />
        </li>
      ))}
    </ul>
  );
}
