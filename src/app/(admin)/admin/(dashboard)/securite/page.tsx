import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTotpSecret, totpUri } from "@/lib/totp";
import { AdminPageHeader } from "@/components/admin/ui";
import { SecurityPanel } from "@/components/admin/security-panel";
import { revokeAllSessions } from "./actions";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  const session = await requirePermission("security:write");
  const admin = await prisma.admin.findUnique({ where: { id: session.id } });
  const enabled = Boolean(admin?.totpEnabled && admin?.totpSecret);
  // Keep the pending secret stable across reloads until it is confirmed or replaced.
  const pendingSecret = enabled ? null : admin?.totpSecret || generateTotpSecret();
  if (!enabled && !admin?.totpSecret) {
    await prisma.admin.update({
      where: { id: session.id },
      data: { totpSecret: pendingSecret, totpEnabled: false },
    });
  }
  const activeSessions = await prisma.adminSession.findMany({
    where: { adminId: session.id, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, ip: true, userAgent: true, createdAt: true, lastSeenAt: true },
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Protection du compte"
        title="Sécurité & 2FA"
        description="Authentification à deux facteurs TOTP et gestion des sessions actives."
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="admin-card p-5">
          <h2 className="font-display text-base uppercase tracking-tight">
            Authentification à deux facteurs (TOTP)
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {enabled
              ? "La vérification à deux facteurs est active. Chaque connexion demande un code à 6 chiffres généré par votre application d'authentification."
              : "Scannez le QR code ou saisissez la clé secrète dans Google Authenticator, 1Password ou Authy, puis validez avec un code à 6 chiffres."}
          </p>
          <SecurityPanel
            enabled={enabled}
            secret={pendingSecret || ""}
            uri={pendingSecret && admin ? totpUri(admin.email, pendingSecret) : ""}
          />
        </section>

        <section className="admin-card p-5">
          <h2 className="font-display text-base uppercase tracking-tight">
            Sessions actives ({activeSessions.length})
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Chaque session est liée à un jeton opaque haché en base et expire après 12 heures.
          </p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {activeSessions.map((item) => (
              <li key={item.id} className="py-3 text-[11px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{item.ip || "IP inconnue"}</span>
                  {item.id === session.sessionId && (
                    <span className="bg-ink px-2 py-0.5 text-[9px] uppercase text-cream">
                      Session actuelle
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-muted">{item.userAgent || "—"}</p>
                <p className="mt-1 text-[10px] text-muted">
                  Créée le {new Intl.DateTimeFormat("fr-DZ", { dateStyle: "medium", timeStyle: "short" }).format(item.createdAt)}
                </p>
              </li>
            ))}
          </ul>
          <form action={revokeAllSessions} className="mt-4">
            <button type="submit" className="btn btn-solid w-fit">
              Révoquer toutes les sessions et se déconnecter
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
