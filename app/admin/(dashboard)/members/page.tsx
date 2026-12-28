import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import MembersManager, {
  type AdminMemberCategoryRow,
  type AdminMemberRow,
  type AdminSkillRow,
} from "./members-manager";

export const instant = false;

export const metadata: Metadata = {
  title: "Kelola Anggota",
};

export default async function AdminMembersPage() {
  await connection();
  const [rows, categoryRows, skillRows] = await Promise.all([
    prisma.member.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        categories: { orderBy: { categoryId: "asc" } },
        skills: { orderBy: { skillId: "asc" } },
      },
    }),
    prisma.memberCategory.findMany({
      orderBy: { id: "asc" },
      include: { _count: { select: { members: true } } },
    }),
    prisma.skill.findMany({
      orderBy: { id: "asc" },
      include: { _count: { select: { members: true } } },
    }),
  ]);

  const initialMembers: AdminMemberRow[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    credential: r.credential ?? "",
    specialty: r.specialty,
    allEvent: r.allEvent,
    categoryIds: r.categories.map((c) => c.categoryId),
    skillIds: r.skills.map((s) => s.skillId),
    tagline: r.tagline,
    phone: r.phone,
    instagram: r.instagram ?? "",
    photoUrl: r.photoUrl,
    audioUrl: r.audioUrl ?? "",
    isActive: r.isActive,
    sortOrder: r.sortOrder,
    createdAt: r.createdAt.toISOString(),
  }));

  const initialCategories: AdminMemberCategoryRow[] = categoryRows.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    memberCount: c._count.members,
  }));

  const initialSkills: AdminSkillRow[] = skillRows.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    memberCount: s._count.members,
  }));

  return (
    <MembersManager
      initialMembers={initialMembers}
      initialCategories={initialCategories}
      initialSkills={initialSkills}
    />
  );
}
