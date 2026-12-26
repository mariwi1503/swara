import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth";
import PasswordForm from "./password-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Akun Admin",
};

export default async function AdminAccountPage() {
  await connection();
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return <PasswordForm email={session.email} />;
}
