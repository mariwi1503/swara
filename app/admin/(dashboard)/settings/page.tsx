import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveSiteSettings } from "@/lib/site-settings";
import SettingsManager from "./settings-manager";

export const instant = false;

export const metadata: Metadata = {
  title: "Pengaturan Website",
};

export default async function AdminSettingsPage() {
  await connection();
  const rows = await prisma.siteSetting.findMany();
  return <SettingsManager initialSettings={resolveSiteSettings(rows)} />;
}
