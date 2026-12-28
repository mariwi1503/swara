import Image from "next/image";
import Link from "next/link";
import logo from "@/public/images/logo-light.png";
import { getSiteSettings } from "@/lib/content";
import { credentials } from "../_data/organization";
import { humasChatLink, navLinks, ORG_FULL_NAME, ORG_NAME } from "../_data/site";
import { instagramUrl } from "../_data/members";
import { Instagram, MapPin, WhatsApp } from "./icons";

export default async function SiteFooter() {
  const { identity: org, contact } = await getSiteSettings();

  return (
    <footer className="border-t border-white/10 bg-swara-950 text-white/70">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="-ml-3 inline-block" aria-label={`${ORG_NAME} — Beranda`}>
            <Image src={logo} alt={`${ORG_NAME} — ${ORG_FULL_NAME}`} className="h-14 w-auto" sizes="260px" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{ORG_FULL_NAME}.</p>
          <p className="mt-2 font-serif text-lg text-white/90 italic">{org.tagline}</p>
          <ul className="mt-6 space-y-1 text-xs text-white/55">
            {credentials.map((c) => (
              <li key={c.title}>
                {c.title} · {c.detail}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-white/55 uppercase">Jelajahi</p>
          <ul className="mt-4 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/join" className="transition-colors hover:text-white">
                Gabung SWARA
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-white/55 uppercase">Kontak</p>
          <ul className="mt-4 space-y-4 text-sm">
            <li>
              <a
                href={humasChatLink(contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <WhatsApp className="h-4 w-4 text-swara-gold" />
                {contact.humasPhone} · {contact.humasLabel}
              </a>
            </li>
            <li>
              <a
                href={instagramUrl(contact.handle)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram @${contact.handle}`}
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <Instagram className="h-4 w-4 text-swara-gold" />@{contact.handle}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-swara-gold" />
              {contact.area}
            </li>
          </ul>
          <Link
            href="/admin/login"
            rel="nofollow"
            className="mt-6 inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:border-white/40 hover:text-white"
          >
            Login Admin
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-1.5 px-6 py-6 text-center text-xs text-white/55 lg:px-10">
          <p>© 2025 {ORG_NAME} — {ORG_FULL_NAME}.</p>
          <p>
            Powered by: <span className="font-semibold text-white/75">PT. Kuadran Teknologi</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
