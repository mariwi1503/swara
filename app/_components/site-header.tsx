import Image from "next/image";
import Link from "next/link";
import logoMark from "@/public/images/logo-mark-light.png";
import { navLinks, ORG_NAME } from "../_data/site";
import MobileMenu from "./mobile-menu";
import NavLink from "./nav-link";

export default function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Blur di lapisan terpisah: backdrop-filter pada <header> akan mengurung overlay menu mobile. */}
      <div aria-hidden className="absolute inset-0 -z-10 border-b border-white/10 bg-swara-950/90 shadow-[0_1px_24px_rgb(0_0_0/0.25)] backdrop-blur-lg" />
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6 lg:h-[72px] lg:px-10">
        <Link href="/" className="relative z-[60] -ml-2 flex items-center" aria-label={`${ORG_NAME} — Beranda`}>
          <Image src={logoMark} alt={ORG_NAME} preload className="h-8 w-auto lg:h-9" sizes="180px" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-[15px] font-semibold text-white lg:flex xl:gap-8">
          {navLinks.map((l) => (
            <NavLink
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-swara-gold"
              activeClassName="text-swara-gold"
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}
