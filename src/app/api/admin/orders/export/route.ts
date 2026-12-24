import { getAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { statusLabels } from "@/lib/utils";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function csvCell(value: string | number) {
  let stringValue = String(value ?? "");
  // Prevent CSV formula injection from user-provided fields in spreadsheet apps.
  if (/^\s*[=+\-@]/.test(stringValue)) {
    stringValue = `'${stringValue}`;
  }
  return `"${stringValue.replace(/"/g, '""')}"`;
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
    action: "admin.export.orders",
    entityType: "export",
    entityId: "orders",
  });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const header = [
    "Numéro",
    "Date",
    "Statut",
    "Nom",
    "Téléphone",
    "Email",
    "Wilaya",
    "Commune",
    "Adresse",
    "Type livraison",
    "Articles",
    "Sous-total (DA)",
    "Livraison (DA)",
    "Total (DA)",
    "Notes",
  ];

  const rows = orders.map((order) => [
    order.orderNumber,
    order.createdAt.toISOString(),
    statusLabels[order.status] ?? order.status,
    order.fullName,
    order.phone,
    order.email,
    order.wilayaName,
    order.commune,
    order.address,
    order.deliveryType === "home" ? "Domicile" : "Bureau",
    order.items.map((item) => `${item.name} x${item.quantity} ${item.size}`).join(" | "),
    order.subtotal,
    order.deliveryFee,
    order.total,
    order.notes,
  ]);

  const csv = "\uFEFF" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const fileDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Algiers",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tillaswear-commandes-${fileDate}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
