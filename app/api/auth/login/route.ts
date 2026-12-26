import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { clearLoginAttempts, registerLoginAttempt } from "@/lib/login-limit";
import { prisma } from "@/lib/prisma";
import { loginSchema, parseJsonBody } from "@/lib/validators";

function blocked(seconds: number) {
  return NextResponse.json(
    { error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(seconds / 60)} menit.` },
    { status: 429, headers: { "Retry-After": String(seconds) } },
  );
}

export async function POST(req: Request) {
  const parsed = await parseJsonBody(req, loginSchema);
  if (parsed.error) return parsed.error;

  try {
    const { email, password } = parsed.data;

    const attempt = await registerLoginAttempt(email);
    if (!attempt.allowed) return blocked(attempt.retrySeconds);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      if (attempt.remaining === 0) return blocked(attempt.retrySeconds);
      return NextResponse.json(
        { error: `Email atau password salah. Sisa percobaan: ${attempt.remaining}.` },
        { status: 401 },
      );
    }

    await clearLoginAttempts(email);
    await setSessionCookie(user);

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
