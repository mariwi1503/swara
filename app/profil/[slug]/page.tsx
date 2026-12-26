import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Download, Instagram, WhatsApp } from "@/app/_components/icons";
import VoiceSample from "@/app/_components/voice-sample";
import { fullName, instagramUrl, memberChatLink } from "@/app/_data/members";
import { ORG_FULL_NAME, ORG_NAME } from "@/app/_data/site";
import { getPublicMemberBySlug, getPublicMembers } from "@/lib/content";
import logo from "@/public/images/logo-light.png";

export async function generateStaticParams() {
  const members = await getPublicMembers();
  // Next.js menolak daftar kosong saat build; slug ini berakhir di notFound().
  if (members.length === 0) return [{ slug: "__placeholder__" }];
  return members.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/profil/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getPublicMemberBySlug(slug);
  if (!m) return {};
  const description = `${fullName(m)} — ${m.specialty}. Anggota ${ORG_NAME} (${ORG_FULL_NAME}).`;
  return {
    title: `${m.name} — ${m.specialty}`,
    description,
    // Khusus untuk dibagikan; di mesin pencari cukup profil di website (/mc/[slug]).
    robots: { index: false, follow: true },
    openGraph: { title: `${m.name} · MC ${ORG_NAME} Kota Batam`, description },
  };
}

const cardSize = "w-full max-w-sm flex-1 min-h-[28rem] max-h-[38rem] rounded-[1.75rem]";
const textLink =
  "inline-flex items-center gap-2 py-1.5 text-sm font-semibold text-white/65 transition-colors hover:text-white";

/** Kartu anggota satu MC untuk dibagikan: desainnya sama di semua ukuran layar, tanpa kerangka website. */
export default function SharedProfilePage({ params }: PageProps<"/profil/[slug]">) {
  return (
    <main className="card-stage flex min-h-svh flex-1 flex-col items-center justify-center gap-5 px-5 py-6">
      <Suspense fallback={<div aria-hidden className={`${cardSize} animate-pulse bg-white/5`} />}>
        <MemberIdCard params={params} />
      </Suspense>
    </main>
  );
}

async function MemberIdCard({ params }: Pick<PageProps<"/profil/[slug]">, "params">) {
  const { slug } = await params;
  const m = await getPublicMemberBySlug(slug);
  if (!m) notFound();

  return (
    <>
      <article className={`card-frame relative flex p-[1.5px] ${cardSize}`}>
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[calc(1.75rem-1.5px)] p-6">
          <div className="absolute inset-0 portrait-bg">
            <Image
              src={m.photo}
              alt={`Foto ${m.name}`}
              fill
              preload
              unoptimized={m.photo.startsWith("/api/uploads/")}
              sizes="24rem"
              className="object-cover object-top"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-swara-950 via-swara-950/85 via-30% to-transparent to-60%"
            />
          </div>
          <div aria-hidden className="card-lines absolute inset-0 mask-t-from-25% mask-t-to-55%" />
          <div aria-hidden className="card-sheen absolute inset-0" />

          <Image src={logo} alt={ORG_NAME} sizes="128px" className="relative -ml-3 h-auto w-32" />

          <div className="relative">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-swara-gold uppercase">
              Anggota {ORG_NAME}
            </p>
            <h1
              className={`mt-2 font-serif leading-tight break-words text-white ${m.name.length > 22 ? "text-2xl" : "text-3xl"}`}
            >
              {m.name}
            </h1>
            {m.credential && <p className="mt-0.5 text-sm text-white/65">{m.credential}</p>}
            <div aria-hidden className="my-3 h-px w-16 bg-gradient-to-r from-swara-gold to-transparent" />
            <p className="line-clamp-2 text-sm font-semibold text-swara-gold-light">{m.specialty}</p>
            <p className="mt-1.5 line-clamp-2 font-serif text-sm text-white/80 italic">“{m.tagline}”</p>
          </div>
        </div>
      </article>

      <div className="relative flex w-full max-w-sm shrink-0 flex-col items-center gap-3">
        <div className="flex w-full flex-col gap-3">
          {m.audio && <VoiceSample src={m.audio} name={m.name} />}
          <div className="flex gap-3">
            <a
              href={memberChatLink(m)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-swara-gold px-6 py-3.5 font-semibold whitespace-nowrap text-swara-950 transition-colors hover:bg-swara-gold-light"
            >
              <WhatsApp className="h-5 w-5 shrink-0" />
              Hubungi via WhatsApp
            </a>
            {m.instagram && (
              <a
                href={instagramUrl(m.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram @${m.instagram}`}
                title={`@${m.instagram}`}
                className="grid h-13 w-13 shrink-0 place-items-center rounded-full border border-swara-gold/40 text-swara-gold transition-colors hover:bg-swara-gold/10"
              >
                <Instagram className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-7">
          <a href={`/profil/${m.slug}/gambar`} download className={textLink}>
            <Download className="h-4 w-4" />
            Unduh Gambar
          </a>
          <Link
            href={`/mc/${m.slug}`}
            className={`group ${textLink}`}
          >
            Lihat di website
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </>
  );
}
