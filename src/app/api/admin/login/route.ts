import { NextResponse } from "next/server";
import {
  authenticateAdmin,
  createAdminSession,
  createTotpChallenge,
  verifyTotpChallenge,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { verifyTotp } from "@/lib/totp";
import { logAudit } from "@/lib/audit";
import { loginSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Identifiants invalides." }, { status: 400 });
  }

  const { email, password, totpCode, totpChallenge, turnstileToken } = parsed.data;
  if (!(await verifyTurnstile(turnstileToken, request))) {
    return NextResponse.json({ error: "Vérification de sécurité échouée." }, { status: 400 });
  }

  const result = await authenticateAdmin(email, password);
  if (result.status === "locked") {
    return NextResponse.json(
      { error: "Compte temporairement verrouillé. Réessayez dans 15 minutes." },
      { status: 423 },
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json(
      { error: "Email ou mot de passe incorrect." },
      { status: 401 },
    );
  }

  const admin = result.admin;

  if (admin.totpEnabled && admin.totpSecret) {
    // Step 1: password accepted, require the 6-digit TOTP code to finish login.
    if (!totpCode) {
      const challenge = await createTotpChallenge(admin.id);
      return NextResponse.json(
        { requiresTotp: true, totpChallenge: challenge },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (
      !totpChallenge ||
      !(await verifyTotpChallenge(totpChallenge, admin.id)) ||
      !verifyTotp(admin.totpSecret, totpCode)
    ) {
      await logAudit({
        actor: { id: admin.id, email: admin.email, role: admin.role },
        action: "admin.login.totp_failed",
        entityType: "admin",
        entityId: admin.id,
      });
      return NextResponse.json(
        { error: "Code 2FA invalide ou expiré.", requiresTotp: true },
        { status: 401 },
      );
    }
  }

  await createAdminSession({
    id: admin.id,
    email: admin.email,
    name: admin.name,
    sessionVersion: admin.sessionVersion,
  });
  await logAudit({
    actor: { id: admin.id, email: admin.email, role: admin.role },
    action: "admin.login.success",
    entityType: "admin",
    entityId: admin.id,
  });

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
