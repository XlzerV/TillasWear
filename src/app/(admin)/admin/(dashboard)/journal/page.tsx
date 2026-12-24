import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, AdminEmpty } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("fr-DZ", {
  dateStyle: "short",
  timeStyle: "medium",
});

export default async function AuditJournalPage() {
  await requirePermission("audit:read");
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Traçabilité"
        title="Journal d'audit"
        description="150 dernières actions d'administration, connexions et exports."
      />

      {logs.length === 0 ? (
        <AdminEmpty title="Aucune action enregistrée" description="Le journal se remplit automatiquement." />
      ) : (
        <section className="admin-card mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-line bg-cream-deep/60 text-[9px] uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Acteur</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-4 py-3">Cible</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-cream-deep/40">
                  <td className="whitespace-nowrap px-4 py-2.5 text-muted">
                    {dateFormat.format(log.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium">{log.action}</td>
                  <td className="px-4 py-2.5">{log.actorEmail || "—"}</td>
                  <td className="px-4 py-2.5 text-muted">{log.role || "—"}</td>
                  <td className="px-4 py-2.5 text-muted">
                    {[log.entityType, log.entityId].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-muted">{log.ip || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
