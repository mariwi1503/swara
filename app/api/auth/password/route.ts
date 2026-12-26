import { NextResponse } from "next/server";
import { hashPassword, requireAdminApi, setSessionCookie, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema, parseJsonBody } from "@/lib/validators";

export async function POST(req: Request) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  const parsed = await parseJsonBody(req, changePasswordSchema);
  if (parsed.error) return parsed.error;

  try {
    const { currentPassword, newPassword } = parsed.data;

    const user = await prisma.user.findUniqueOrThrow({ where: { id: session.sub } });
    if (!(await verifyPassword(currentPassword, user.passwordHash))) {
      return NextResponse.json({ error: "Password saat ini salah." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });

    // Semua sesi lama gugur; perangkat ini diberi sesi baru agar tetap login.
    await setSessionCookie(updated);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Change password error:", err);
    return NextResponse.json({ error: "Gagal mengganti password." }, { status: 500 });
  }
}
