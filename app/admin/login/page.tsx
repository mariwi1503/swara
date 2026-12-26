import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="page-glow flex min-h-screen flex-1 items-center justify-center px-6 py-16 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-swara-900/80 p-8 shadow-2xl backdrop-blur-md sm:p-10">
        <p className="text-xs font-semibold tracking-[0.25em] text-swara-aqua uppercase">SWARA Admin</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Masuk Panel Konten</h1>
        <p className="mt-2 text-sm text-white/65">Kelola data Anggota dan artikel website SWARA Kota Batam.</p>

        <div className="mt-8">
          <LoginForm />
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-center">
          <Link href="/" className="text-xs text-white/55 transition-colors hover:text-swara-gold">
            ← Kembali ke website SWARA
          </Link>
        </div>
      </div>
    </main>
  );
}
