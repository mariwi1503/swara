"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import logoMark from "@/public/images/logo-mark-light.png";

type NavItem = {
  href: string;
  label: string;
  exact: boolean;
  pageTitle: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    exact: true,
    pageTitle: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/admin/members",
    label: "Anggota",
    exact: false,
    pageTitle: "Kelola Anggota",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/admin/articles",
    label: "Artikel",
    exact: false,
    pageTitle: "Kelola Artikel",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <line x1="10" y1="9" x2="8" y2="9" />
      </svg>
    ),
  },
  {
    href: "/admin/activities",
    label: "Galeri",
    exact: false,
    pageTitle: "Kelola Galeri Kegiatan",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    ),
  },
  {
    href: "/admin/settings",
    label: "Pengaturan",
    exact: false,
    pageTitle: "Pengaturan Website",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="4" y1="17" x2="20" y2="17" />
        <circle cx="9" cy="7" r="2.5" fill="currentColor" />
        <circle cx="15" cy="17" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/admin/account",
    label: "Akun",
    exact: false,
    pageTitle: "Akun Admin",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    ),
  },
];

export default function AdminShell({
  userName,
  userEmail,
  children,
}: {
  userName: string;
  userEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentNav =
    navItems.find((item) => (item.exact ? pathname === item.href : pathname?.startsWith(item.href))) ?? navItems[0];

  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "A";

  async function onLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (isMobile = false) => {
    const compact = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-swara-950 text-white">
        {/* Brand + Collapse button */}
        <div className={`flex h-16 items-center border-b border-white/8 px-4 ${compact ? "justify-center" : "justify-between"}`}>
          {!compact && (
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 pl-1">
              <Image src={logoMark} alt="SWARA" className="h-7 w-auto" sizes="140px" />
            </Link>
          )}
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`}
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav aria-label="Menu Admin" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={compact ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  compact ? "justify-center px-2.5" : ""
                } ${
                  active
                    ? "bg-white font-semibold text-swara-950 shadow-sm"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className={active ? "text-swara-primary" : "text-white/70"}>{item.icon}</span>
                {!compact && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Logout */}
        <div className="border-t border-white/8 p-3">
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            title={compact ? "Keluar" : undefined}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60 ${
              compact ? "justify-center px-2.5" : ""
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!compact && <span>{loggingOut ? "Keluar..." : "Keluar"}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-1 bg-[#f7f8fa] text-swara-950">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "lg:w-[72px]" : "lg:w-60"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-swara-950/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-2xl">{sidebarContent(true)}</aside>
        </div>
      )}

      {/* Right Column: Top Header + Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-swara-950/8 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-swara-950/10 text-swara-950/75 hover:bg-swara-950/5 lg:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg leading-tight font-bold tracking-tight text-swara-950 sm:text-xl">
                {currentNav.pageTitle}
              </h1>
              <p className="hidden truncate text-xs text-swara-950/55 sm:block">
                Selamat datang kembali, {userName}!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Buka website publik"
              className="inline-flex items-center gap-1.5 rounded-lg border border-swara-950/12 bg-white px-3 py-1.5 text-xs font-medium text-swara-950/75 transition hover:border-swara-primary/40 hover:text-swara-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span className="hidden sm:inline">Lihat Web</span>
            </Link>

            <div className="h-5 w-px bg-swara-950/10" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-swara-primary text-xs font-bold text-white shadow-xs">
                {initials}
              </div>
              <div className="hidden text-left leading-tight md:block">
                <p className="max-w-[140px] truncate text-sm font-semibold text-swara-950">{userName}</p>
                <p className="max-w-[140px] truncate text-[11px] text-swara-950/55">{userEmail}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
