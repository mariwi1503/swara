import Image from "next/image";
import Link from "next/link";
import logoMark from "@/public/images/logo-mark-light.png";
import { navLinks } from "../_data/site";
import MobileMenu from "./mobile-menu";
import NavLink from "./nav-link";

export default function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Blur di lapisan terpisah: backdrop-filter pada <header> akan mengurung overlay menu mobile. */}
      <div aria-hidden className="absolute inset-0 -z-10 border-b border-white/10 bg-swara-950/90 shadow-[0_1px_24px_rgb(0_0_0/0.25)] backdrop-blur-lg" />
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6 lg:h-[72px] lg:px-10">
        <Link href="/" className="relative z-[60] -ml-2 flex items-center" aria-label="SWARA — Beranda">
          <Image src={logoMark} alt="SWARA" preload className="h-8 w-auto lg:h-9" sizes="180px" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-5 text-[15px] font-semibold text-white md:flex lg:gap-8">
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
        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden rounded-full bg-swara-gold px-5 py-2 text-sm font-semibold whitespace-nowrap text-swara-950 transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Booking MC
          </Link>
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}
