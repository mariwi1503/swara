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
    <div className="md:hidden">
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
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-50 bg-swara-950/97 px-6 pt-24 backdrop-blur-xl"
      >
        <nav aria-label="Navigasi seluler" className="flex flex-col gap-1 text-white">
          {links.map((l) => (
            <NavLink
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="border-b border-white/10 py-4 text-2xl font-semibold"
              activeClassName="text-swara-gold"
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="mt-8 rounded-full bg-swara-gold py-4 text-center font-semibold text-swara-950"
          >
            Booking MC
          </Link>
        </nav>
      </div>
    </div>
  );
}
