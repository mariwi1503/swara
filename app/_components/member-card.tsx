import Image from "next/image";
import Link from "next/link";
import type { Member } from "../_data/members";
import { ArrowRight } from "./icons";

export default function MemberCard({
  member,
  eager = false,
  showAllEventBadge = true,
}: {
  member: Member;
  eager?: boolean;
  showAllEventBadge?: boolean;
}) {
  return (
    <Link
      href={`/mc/${member.slug}`}
      className="group relative block overflow-hidden rounded-3xl portrait-bg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-swara-gold"
    >
      <div className="relative aspect-[4/5]">
        <Image
          src={member.photo}
          alt={`Foto ${member.name}`}
          fill
          unoptimized={member.photo.startsWith("/api/uploads/")}
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-swara-primary-dark/95 via-swara-primary-dark/70 via-22% to-transparent to-50%"
        />
        {showAllEventBadge && member.allEvent && (
          <span className="absolute top-4 left-4 rounded-full bg-swara-primary-dark/80 px-3 py-1 text-[11px] font-semibold tracking-wide text-swara-gold-light backdrop-blur-sm">
            Semua Acara
          </span>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <h3 className="text-base leading-tight font-bold text-white sm:text-lg">{member.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-white/90 sm:text-sm">{member.specialty}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-swara-gold-light sm:text-sm">
          Lihat profil
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
