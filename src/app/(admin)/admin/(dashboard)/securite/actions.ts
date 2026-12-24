"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authenticateAdmin, destroyAdminSession, requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { verifyTotp } from "@/lib/totp";
import { totpDisableSchema, totpSetupSchema } from "@/lib/validation";

export type SecurityState = { error?: string; success?: string };

export async function enableTotp(
  _previous: SecurityState,
  formData: FormData,
): Promise<SecurityState> {
  const session = await requirePermission("security:write");
  const parsed = totpSetupSchema.safeParse({
    secret: formData.get("secret"),
    code: formData.get("code"),
  });
  const admin = await prisma.admin.findUnique({ where: { id: session.id } });
  if (!parsed.success || !admin || admin.totpEnabled || !admin.totpSecret || parsed.data.secret !== admin.totpSecret) {
    return { error: "Session d'activation expirée. Rechargez la page." };
  }

  if (!verifyTotp(admin.totpSecret, parsed.data.code)) {
    return { error: "Code 2FA invalide." };
  }

  await prisma.$transaction([
    prisma.admin.update({
      where: { id: session.id },
      data: { totpSecret: parsed.data.secret, totpEnabled: true },
    }),
    prisma.adminSession.updateMany({
      where: { adminId: session.id, id: { not: session.sessionId }, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await logAudit({
    actor: session,
    action: "admin.security.totp_enabled",
    entityType: "admin",
    entityId: session.id,
  });
  revalidatePath("/admin/securite");
  return { success: "Authentification à deux facteurs activée." };
}

export async function disableTotp(_previous: SecurityState, formData: FormData): Promise<SecurityState> {
  const session = await requirePermission("security:write");
  const parsed = totpDisableSchema.safeParse({
    password: formData.get("password"),
    code: formData.get("code"),
  });
  if (!parsed.success) return { error: "Champs invalides." };

  const admin = await prisma.admin.findUnique({ where: { id: session.id } });
  if (!admin?.totpSecret || !verifyTotp(admin.totpSecret, parsed.data.code)) {
    return { error: "Code 2FA invalide." };
  }

  const result = await authenticateAdmin(admin.email, parsed.data.password);
  if (result.status !== "ok") return { error: "Mot de passe incorrect." };

  await prisma.admin.update({
    where: { id: session.id },
    data: {
      totpEnabled: false,
      totpSecret: null,
      sessionVersion: { increment: 1 },
    },
  });
  await logAudit({
    actor: session,
    action: "admin.security.totp_disabled",
    entityType: "admin",
    entityId: session.id,
  });
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function revokeAllSessions(formData: FormData) {
  const session = await requirePermission("security:write");
  await prisma.admin.update({
    where: { id: session.id },
    data: { sessionVersion: { increment: 1 } },
  });
  await prisma.adminSession.updateMany({
    where: { adminId: session.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  await logAudit({
    actor: session,
    action: "admin.security.sessions_revoked",
    entityType: "admin",
    entityId: session.id,
  });
  await destroyAdminSession();
  redirect("/admin/login");
}
