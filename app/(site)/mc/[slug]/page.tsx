import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fullName, instagramUrl, memberChatLink } from "@/app/_data/members";
import { getPublicMemberBySlug, getPublicMembers, getSiteSettings } from "@/lib/content";
import { humasAdviceLink, ORG_FULL_NAME, ORG_NAME, SITE_URL } from "@/app/_data/site";
import { ArrowLeft, ArrowRight, Instagram, Phone, WhatsApp } from "@/app/_components/icons";
import MemberCard from "@/app/_components/member-card";
import ShareProfile from "@/app/_components/share-profile";
import VoiceSample from "@/app/_components/voice-sample";

export async function generateStaticParams() {
  const members = await getPublicMembers();
  // Next.js menolak daftar kosong saat build; slug ini berakhir di notFound().
  if (members.length === 0) return [{ slug: "__placeholder__" }];
  return members.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/mc/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getPublicMemberBySlug(slug);
  if (!m) return {};
  const description = `${fullName(m)} — ${m.specialty}. Anggota ${ORG_NAME} (${ORG_FULL_NAME}). Hubungi langsung lewat WhatsApp.`;
  return {
    title: `${m.name} — ${m.specialty}`,
    description,
    alternates: { canonical: `/mc/${m.slug}` },
    openGraph: { title: `${m.name} · MC ${ORG_NAME} Kota Batam`, description },
  };
}

/**
 * Kerangka halaman (tombol kembali + tata letak) tidak bergantung pada slug, jadi bisa
 * dipakai bersama oleh semua link MC (Partial Prefetching). Profil yang bergantung pada
 * `params` dibaca di dalam <Suspense>.
 */
export default function MemberPage({ params }: PageProps<"/mc/[slug]">) {
  return (
    <main className="page-glow flex-1 pt-22 text-white lg:pt-26">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <Link
          href="/members"
          className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar anggota
        </Link>
        <Suspense fallback={<ProfileSkeleton />}>
          <MemberProfile params={params} />
        </Suspense>
      </div>
    </main>
  );
}

/** Placeholder dengan bentuk yang sama seperti profil, agar tidak ada pergeseran tata letak. */
function ProfileSkeleton() {
  return (
    <div aria-hidden className="mt-8 grid animate-pulse gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
      <div className="aspect-[4/5] rounded-[2rem] bg-white/5" />
      <div className="space-y-5 lg:py-6">
        <div className="h-3 w-32 rounded-full bg-white/10" />
        <div className="h-14 w-3/4 rounded-2xl bg-white/10" />
        <div className="h-6 w-1/2 rounded-full bg-swara-gold/20" />
        <div className="h-6 w-2/3 rounded-full bg-white/10" />
        <div className="flex gap-3 pt-6">
          <div className="h-12 w-52 rounded-full bg-swara-gold/20" />
          <div className="h-12 w-52 rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}

async function MemberProfile({ params }: Pick<PageProps<"/mc/[slug]">, "params">) {
  const { slug } = await params;
  const [m, members, { contact }] = await Promise.all([
    getPublicMemberBySlug(slug),
    getPublicMembers(),
    getSiteSettings(),
  ]);
  if (!m) notFound();

  const others = members.filter((o) => o.slug !== m.slug);
  // Rekomendasi: yang berbagi kategori lebih dulu, lalu sisanya; ambil 4.
  const related = [
    ...others.filter((o) => o.categories.some((c) => m.categories.includes(c))),
    ...others.filter((o) => !o.categories.some((c) => m.categories.includes(c))),
  ].slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName(m),
    jobTitle: m.specialty,
    image: `${SITE_URL}${m.photo}`,
    url: `${SITE_URL}/mc/${m.slug}`,
    ...(m.instagram ? { sameAs: [instagramUrl(m.instagram)] } : {}),
    memberOf: { "@type": "Organization", name: ORG_FULL_NAME, url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] portrait-bg">
            <Image
              src={m.photo}
              alt={`Foto ${m.name}`}
              fill
              preload
              unoptimized={m.photo.startsWith("/api/uploads/")}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-top"
            />
          </div>
        </div>

        <div className="lg:py-6">
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-swara-aqua uppercase">
            <span className="h-px w-8 bg-swara-aqua/60" />
            Anggota {ORG_NAME}
          </p>
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">{m.name}</h1>
          {m.credential && <p className="mt-2 text-lg text-white/55">{m.credential}</p>}
          <p className="mt-6 text-xl font-semibold text-swara-gold">{m.specialty}</p>
          <p className="mt-3 font-serif text-2xl text-white/85 italic">“{m.tagline}”</p>

          <ul className="mt-8 flex flex-wrap gap-2">
            {m.skills?.map((s) => (
              <li key={`skill-${s}`} className="rounded-full bg-swara-aqua/15 px-3 py-1 text-sm font-medium text-swara-aqua-light">
                {s}
              </li>
            ))}
            {m.allEvent ? (
              <li className="rounded-full bg-swara-gold/15 px-3 py-1 text-sm text-swara-gold">Semua jenis acara</li>
            ) : (
              m.categories.map((c) => (
                <li key={c} className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/75">
                  {c}
                </li>
              ))
            )}
          </ul>

          {m.audio && (
            <div className="mt-10 max-w-md">
              <VoiceSample src={m.audio} name={m.name} />
            </div>
          )}

          <div className="mt-10 grid gap-3 sm:w-fit sm:auto-cols-fr sm:grid-flow-col">
            <a
              href={memberChatLink(m)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-swara-gold px-7 py-3.5 font-semibold text-swara-950 transition-transform hover:-translate-y-0.5"
            >
              <WhatsApp className="h-5 w-5" />
              Hubungi via WhatsApp
            </a>
            {m.instagram && (
              <a
                href={instagramUrl(m.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 font-semibold transition-colors hover:bg-white/10"
              >
                <Instagram className="h-5 w-5" />@{m.instagram}
              </a>
            )}
          </div>

          <ShareProfile
            member={{ slug: m.slug, name: m.name, credential: m.credential, specialty: m.specialty }}
          />

          <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-white/55">Telepon / WhatsApp</dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold">
                <Phone className="h-4 w-4 text-swara-gold" />
                <a href={`tel:+${m.phone.replace(/\D/g, "").replace(/^0/, "62")}`} className="hover:text-swara-gold">
                  {m.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-white/55">Masih bingung memilih?</dt>
              <dd className="mt-1">
                <a
                  href={humasAdviceLink(contact)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-swara-aqua hover:text-white"
                >
                  Minta saran {contact.humasLabel} →
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-24 border-t border-white/10 pt-16 pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Anggota lain di {ORG_NAME}</h2>
            <Link
              href="/members"
              className="group hidden items-center gap-2 text-sm font-semibold text-swara-aqua transition-colors hover:text-white sm:inline-flex"
            >
              Lihat semua {members.length} anggota
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {related.map((o) => (
              <li key={o.slug}>
                <MemberCard member={o} />
              </li>
            ))}
          </ul>
          <div className="mt-10 flex justify-center sm:hidden">
            <Link
              href="/members"
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Lihat semua {members.length} anggota
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
