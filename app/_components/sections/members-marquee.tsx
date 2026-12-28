import Link from "next/link";
import type { CSSProperties } from "react";
import { getPublicMembers } from "@/lib/content";
import type { Member } from "../../_data/members";
import { ArrowRight } from "../icons";
import MemberCard from "../member-card";
import SectionHeading from "../section-heading";

/** Sampai jumlah ini semua kartu muat berjajar di layar laptop, jadi barisnya diam. */
const STATIC_MAX = 4;

/**
 * Barisan kartu anggota di beranda; berjalan terus bila anggotanya cukup banyak. Murni CSS (lihat `.marquee` di
 * globals.css): berhenti saat disorot atau difokus, dan menjadi baris yang bisa digeser biasa
 * bila pengunjung meminta animasi dikurangi.
 */
export default async function MembersMarquee() {
  const members = await getPublicMembers();
  if (members.length === 0) return null;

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

      {members.length <= STATIC_MAX ? (
        <div className="reveal mx-auto mt-10 max-w-7xl snap-x scroll-px-6 overflow-x-auto px-6 py-2 lg:mt-12 lg:px-10">
          <MemberRow members={members} />
        </div>
      ) : (
        <div className="marquee reveal mt-10 lg:mt-12" style={{ "--count": members.length } as CSSProperties}>
          <div className="marquee-track">
            <MemberRow members={members} />
            {/* Salinan kedua agar putaran menyambung tanpa jeda; disembunyikan dari pembaca layar dan Tab. */}
            <MemberRow members={members} duplicate />
          </div>
        </div>
      )}
    </section>
  );
}

function MemberRow({ members, duplicate = false }: { members: Member[]; duplicate?: boolean }) {
  return (
    <ul className={`flex ${duplicate ? "marquee-dup" : ""}`} aria-hidden={duplicate || undefined} inert={duplicate}>
      {members.map((m) => (
        <li key={m.slug} className="marquee-item w-56 shrink-0 snap-start pr-4 sm:w-64 lg:w-72 lg:pr-6">
          <MemberCard member={m} showAllEventBadge={false} />
        </li>
      ))}
    </ul>
  );
}
