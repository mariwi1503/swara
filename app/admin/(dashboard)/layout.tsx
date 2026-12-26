import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { getSession } from "@/lib/auth";
import AdminShell from "../_components/admin-shell";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard Admin",
    template: "%s | Admin SWARA",
  },
  robots: { index: false, follow: false },
};

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  await connection();
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminShell userName={session.name} userEmail={session.email}>
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-1 items-center justify-center bg-[#f7f8fa] text-sm text-swara-950/60">
          Memuat panel admin...
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
