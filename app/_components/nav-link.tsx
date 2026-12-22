"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Kelas tambahan saat link ini adalah halaman yang sedang dibuka. */
  activeClassName?: string;
};

/** Halaman profil MC (/mc/...) termasuk bagian dari menu Anggota. */
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/members" && pathname.startsWith("/mc/")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ActiveLink({ href, className = "", activeClassName = "", ...rest }: Props) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${className} ${active ? activeClassName : ""}`}
      {...rest}
    />
  );
}

/**
 * Link navigasi yang menandai halaman aktif.
 * Dengan Cache Components, usePathname() menunda render di halaman ber-slug dinamis
 * (mis. kerangka /mc/[slug]); fallback-nya link biasa tanpa tanda aktif, jadi navbar
 * tetap ikut terprerender.
 */
export default function NavLink({ activeClassName, ...plain }: Props) {
  return (
    <Suspense fallback={<Link {...plain} />}>
      <ActiveLink {...plain} activeClassName={activeClassName} />
    </Suspense>
  );
}
