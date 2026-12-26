import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminDashboardPage() {
  await connection();
  const [totalMembers, activeMembers, totalArticles, publishedArticles, totalActivities, publishedActivities, totalCategories, totalSkills, recentMembers, recentArticles] =
    await Promise.all([
      prisma.member.count(),
      prisma.member.count({ where: { isActive: true } }),
      prisma.article.count(),
      prisma.article.count({ where: { isPublished: true } }),
      prisma.activity.count(),
      prisma.activity.count({ where: { isPublished: true } }),
      prisma.memberCategory.count(),
      prisma.skill.count(),
      prisma.member.findMany({
        take: 5,
        orderBy: [{ id: "desc" }],
        select: { id: true, name: true, credential: true, specialty: true, photoUrl: true, isActive: true },
      }),
      prisma.article.findMany({
        take: 5,
        orderBy: [{ id: "desc" }],
        select: { id: true, title: true, category: true, date: true, isPublished: true },
      }),
    ]);

  const stats = [
    {
      label: "Total Anggota",
      value: totalMembers,
      sub: `${activeMembers} aktif tampil`,
      href: "/admin/members",
      iconBg: "bg-swara-primary/10 text-swara-primary",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      label: "Total Artikel",
      value: totalArticles,
      sub: `${publishedArticles} diterbitkan`,
      href: "/admin/articles",
      iconBg: "bg-emerald-50 text-emerald-700",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      label: "Galeri Kegiatan",
      value: totalActivities,
      sub: `${publishedActivities} diterbitkan`,
      href: "/admin/activities",
      iconBg: "bg-rose-50 text-rose-700",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      ),
    },
    {
      label: "Kategori Acara",
      value: totalCategories,
      sub: "Filter halaman anggota",
      href: "/admin/members",
      iconBg: "bg-amber-50 text-amber-700",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      ),
    },
    {
      label: "Keahlian / Skill",
      value: totalSkills,
      sub: "Default MC + tambahan",
      href: "/admin/members",
      iconBg: "bg-sky-50 text-sky-700",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group flex items-start justify-between rounded-2xl border border-swara-950/8 bg-white p-5 shadow-xs transition hover:border-swara-primary/35 hover:shadow-sm"
          >
            <div>
              <p className="text-xs font-medium text-swara-950/55">{s.label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-swara-950">{s.value}</p>
              <p className="mt-1.5 text-xs text-swara-950/60 group-hover:text-swara-primary">{s.sub}</p>
            </div>
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.iconBg}`}>{s.icon}</span>
          </Link>
        ))}
      </div>

      {/* Recent Members & Recent Articles */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-swara-950/8 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-swara-950/8 px-5 py-4">
            <h2 className="text-sm font-bold text-swara-950">Anggota Terbaru</h2>
            <Link href="/admin/members" className="text-xs font-semibold text-swara-primary hover:underline">
              Kelola semua →
            </Link>
          </div>
          <ul className="divide-y divide-swara-950/6">
            {recentMembers.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.photoUrl}
                    alt={m.name}
                    className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-1 ring-swara-950/10"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-swara-950">
                      {m.name}
                      {m.credential ? `, ${m.credential}` : ""}
                    </p>
                    <p className="truncate text-xs text-swara-950/55">{m.specialty}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    m.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {m.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </li>
            ))}
            {recentMembers.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-swara-950/50">Belum ada data anggota.</li>
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-swara-950/8 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-swara-950/8 px-5 py-4">
            <h2 className="text-sm font-bold text-swara-950">Artikel Terbaru</h2>
            <Link href="/admin/articles" className="text-xs font-semibold text-swara-primary hover:underline">
              Kelola semua →
            </Link>
          </div>
          <ul className="divide-y divide-swara-950/6">
            {recentArticles.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-swara-950">{a.title}</p>
                  <p className="mt-0.5 text-xs text-swara-950/55">
                    {a.category}
                    {a.date ? ` · ${a.date}` : ""}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    a.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {a.isPublished ? "Terbit" : "Draf"}
                </span>
              </li>
            ))}
            {recentArticles.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-swara-950/50">Belum ada data artikel.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
