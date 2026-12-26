import type { Metadata } from "next";
import { connection } from "next/server";
import { activityInclude } from "@/lib/activities";
import { prisma } from "@/lib/prisma";
import ActivitiesManager from "./activities-manager";
import { toAdminActivity } from "./admin-activity";

export const instant = false;

export const metadata: Metadata = {
  title: "Kelola Galeri",
};

export default async function AdminActivitiesPage() {
  await connection();
  const rows = await prisma.activity.findMany({ include: activityInclude });

  return <ActivitiesManager initialActivities={rows.map(toAdminActivity)} />;
}
