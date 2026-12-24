import { NextResponse } from "next/server";
import { assertCsrf, assertSameOrigin, destroyAdminSession, getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const session = await getAdminSession();
  try {
    await assertCsrf(request);
  } catch {
    return NextResponse.json({ error: "Jeton CSRF invalide." }, { status: 403 });
  }

  if (session) {
    await logAudit({
      actor: session,
      action: "admin.logout",
      entityType: "admin",
      entityId: session.id,
    });
  }
  await destroyAdminSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
