"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Close, Menu } from "./icons";
import NavLink from "./nav-link";

export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        className="relative z-[60] grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white"
      >
        {open ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {/* Panel dropdown di bawah header; area gelap di belakangnya menutup menu saat diketuk. */}
      <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 top-16 bottom-0 z-40">
        <div aria-hidden onClick={() => setOpen(false)} className="absolute inset-0 bg-swara-950/60" />
        <nav
          aria-label="Navigasi seluler"
          className="fade-in relative mx-3 mt-2 flex flex-col sm:mr-6 sm:ml-auto sm:w-80 rounded-2xl border border-white/10 bg-swara-950/97 p-2 text-white shadow-2xl shadow-black/40 backdrop-blur-xl"
        >
          {links.map((l) => (
            <NavLink
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-semibold transition-colors hover:bg-white/5"
              activeClassName="bg-white/5 text-swara-gold"
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="mt-2 rounded-full bg-swara-gold py-3 text-center text-sm font-semibold text-swara-950"
          >
            Booking MC
          </Link>
        </nav>
      </div>
    </div>
  );
}
