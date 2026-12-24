import "server-only";

import { headers } from "next/headers";
import { prisma } from "./prisma";
import type { AdminSession } from "./auth";

export type AuditActor = Pick<AdminSession, "id" | "email" | "role"> | null;

type AuditInput = {
  actor?: AuditActor;
  action: string;
  entityType?: string;
  entityId?: string | number;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
};

/** Best-effort audit trail: never breaks the underlying business operation. */
export async function logAudit(input: AuditInput): Promise<void> {
  try {
    const h = await headers();
    const ip =
      input.ip ||
      h.get("x-real-ip") ||
      h.get("cf-connecting-ip") ||
      h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
      "";
    const userAgent = input.userAgent || h.get("user-agent") || "";

    await prisma.auditLog.create({
      data: {
        actorId: input.actor?.id || null,
        actorEmail: input.actor?.email || "",
        role: input.actor?.role || "",
        action: input.action,
        entityType: input.entityType || "",
        entityId: input.entityId === undefined ? "" : String(input.entityId),
        metadata: input.metadata ? JSON.parse(JSON.stringify(input.metadata)) : undefined,
        ip: ip.slice(0, 64),
        userAgent: userAgent.slice(0, 300),
      },
    });
  } catch (error) {
    console.warn("Audit log unavailable", error instanceof Error ? error.message : error);
  }
}
