import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function csvCell(value: string | number) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  if (!hasPermission(session.role, "exports:read")) {
    return NextResponse.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }
  await logAudit({
    actor: session,
    action: "admin.export.newsletter",
    entityType: "export",
    entityId: "newsletter",
  });

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows = subscribers.map((subscriber) => [
    subscriber.email,
    subscriber.locale,
    subscriber.createdAt.toISOString(),
  ]);

  const csv =
    "\uFEFF" +
    [["Email", "Langue", "Date d'inscription"], ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tillaswear-newsletter-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
