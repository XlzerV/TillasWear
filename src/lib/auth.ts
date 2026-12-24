import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { verify as argon2Verify } from "@node-rs/argon2";
import type { Admin, AdminRole } from "@prisma/client";
import { prisma } from "./prisma";
import { assertPermission, type Permission } from "./rbac";
import { logAudit } from "./audit";
import { getClientIp } from "./rate-limit";

export const SESSION_COOKIE = "__Host-tillaswear_session";
export const CSRF_COOKIE = "__Host-tillaswear_csrf";
export const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours
const TOTP_CHALLENGE_TTL_SECONDS = 5 * 60;
const ARGON2_OPTIONS = {
  algorithm: 2 as const, // Argon2id
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

// Used to equalize timing when an email does not exist.
const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$c2lsbGFzd2Vhcg$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export type AdminSession = {
  /** Alias kept for compatibility with existing callers. */
  sub: string;
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  sessionId: string;
  csrfToken: string;
};

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

function authSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

function requestContext() {
  return headers().then((h) => ({
    ip:
      h.get("x-real-ip") ||
      h.get("cf-connecting-ip") ||
      h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
      "",
    userAgent: h.get("user-agent") || "",
  }));
}

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

/** Issued after password verification when TOTP is enabled; short-lived, not a session. */
export async function createTotpChallenge(adminId: string): Promise<string> {
  return new SignJWT({ purpose: "totp", sub: adminId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOTP_CHALLENGE_TTL_SECONDS}s`)
    .sign(authSecret());
}

export async function verifyTotpChallenge(
  token: string,
  adminId: string,
): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, authSecret(), {
      algorithms: ["HS256"],
    });
    return payload.purpose === "totp" && payload.sub === adminId;
  } catch {
    return false;
  }
}

export async function createAdminSession(admin: {
  id: string;
  email: string;
  name: string;
  sessionVersion?: number;
}): Promise<void> {
  const token = randomToken(32);
  const csrfToken = randomToken(24);
  const { ip, userAgent } = await requestContext();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await prisma.adminSession.create({
    data: {
      adminId: admin.id,
      tokenHash: sha256(token),
      csrfToken,
      sessionVersion: admin.sessionVersion ?? 1,
      ip: ip.slice(0, 64),
      userAgent: userAgent.slice(0, 300),
      expiresAt,
    },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions);
  store.set(CSRF_COOKIE, csrfToken, {
    ...cookieOptions,
    httpOnly: false, // double-submit CSRF token readable by our client code
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.adminSession
      .updateMany({
        where: { tokenHash: sha256(token), revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch((error) => console.warn("Session revocation failed", error));
  }
  store.delete(SESSION_COOKIE);
  store.delete(CSRF_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: sha256(token) },
    include: { admin: true },
  });
  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  if (session.sessionVersion !== session.admin.sessionVersion) return null;

  // Refresh lastSeenAt at most once every 5 minutes to avoid a write per request.
  if (Date.now() - session.lastSeenAt.getTime() > 5 * 60 * 1000) {
    await prisma.adminSession
      .update({ where: { id: session.id }, data: { lastSeenAt: new Date() } })
      .catch(() => {});
  }

  return {
    sub: session.admin.id,
    id: session.admin.id,
    email: session.admin.email,
    name: session.admin.name,
    role: session.admin.role,
    sessionId: session.id,
    csrfToken: session.csrfToken,
  };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requirePermission(permission: Permission): Promise<AdminSession> {
  const session = await requireAdmin();
  assertPermission(session.role, permission);
  return session;
}

export type CredentialResult =
  | { status: "ok"; admin: Admin }
  | { status: "locked" }
  | { status: "invalid" };

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<CredentialResult> {
  const normalized = email.trim().toLowerCase();
  const admin = await prisma.admin.findUnique({ where: { email: normalized } });

  if (admin?.lockedUntil && admin.lockedUntil > new Date()) {
    return { status: "locked" };
  }

  const hash = admin?.passwordHash ?? DUMMY_HASH;
  let valid = false;
  try {
    valid = await argon2Verify(hash, password, ARGON2_OPTIONS);
  } catch {
    valid = false;
  }

  if (!admin || !valid) {
    if (admin) {
      const attempts = admin.failedLoginAttempts + 1;
      await prisma.admin.update({
        where: { id: admin.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      await logAudit({
        actor: { id: admin.id, email: admin.email, role: admin.role },
        action: "admin.login.failed",
        entityType: "admin",
        entityId: admin.id,
      });
    }
    return { status: "invalid" };
  }

  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });
  await logAudit({
    actor: { id: admin.id, email: admin.email, role: admin.role },
    action: "admin.login.password_ok",
    entityType: "admin",
    entityId: admin.id,
  });
  return { status: "ok", admin };
}

/** Legacy-compatible helper (returns Admin | null). */
export async function verifyAdminCredentials(
  email: string,
  password: string,
): Promise<Admin | null> {
  const result = await authenticateAdmin(email, password);
  return result.status === "ok" ? result.admin : null;
}

/** Fail-closed origin check for state-changing admin API routes. */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return; // non-browser clients / same-origin GET
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    if (new URL(origin).host !== host) {
      throw new Error("Cross-origin request blocked.");
    }
  } catch {
    throw new Error("Cross-origin request blocked.");
  }
}

/** Double-submit CSRF check against the __Host- CSRF cookie. */
export async function assertCsrf(request: Request): Promise<void> {
  assertSameOrigin(request);
  const cookieToken = (await cookies()).get(CSRF_COOKIE)?.value;
  const headerToken = request.headers.get("x-csrf-token");
  if (!cookieToken || !headerToken) throw new Error("CSRF token missing.");
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("CSRF token invalid.");
  }
}

export function clientIpFromRequest(request: Request): string {
  return getClientIp(request);
}
