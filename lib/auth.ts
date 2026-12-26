import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "swara_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari
const BCRYPT_SALT_ROUNDS = 12;

export type SessionUser = {
  sub: number;
  email: string;
  name: string;
  exp: number;
  /** Sidik password saat login; sesi gugur begitu password diganti. */
  pwd: string;
};

type AuthUser = { id: number; email: string; name: string; passwordHash: string };

function getAuthSecret(): string {
  return requireEnv("AUTH_SECRET");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;
  return bcrypt.compare(password, storedHash);
}

function sign(data: string): string {
  return createHmac("sha256", getAuthSecret()).update(data).digest("base64url");
}

function passwordFingerprint(passwordHash: string): string {
  return sign(`pwd:${passwordHash}`);
}

export function createSessionToken(user: AuthUser): string {
  const payload: SessionUser = {
    sub: user.id,
    email: user.email,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    pwd: passwordFingerprint(user.passwordHash),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = sign(encoded);

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionUser;
    if (!payload.sub || !payload.email || !payload.exp || !payload.pwd) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { passwordHash: true } });
  return user && passwordFingerprint(user.passwordHash) === session.pwd ? session : null;
}

export async function setSessionCookie(user: AuthUser) {
  const token = createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAdminApi(): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Tidak terautentikasi. Silakan login terlebih dahulu." }, { status: 401 }),
    };
  }
  return { session, error: null };
}
