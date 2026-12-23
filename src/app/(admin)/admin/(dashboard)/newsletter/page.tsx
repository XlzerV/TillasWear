import Link from "next/link";
import { Download, Mail, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminEmpty, AdminPageHeader, StatCard } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { deleteSubscriber } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  const [subscribers, total, lastSevenDays] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Marketing"
        title="Newsletter"
        description="Les visiteurs inscrits depuis la page d'accueil et le pied de page."
        action={{ href: "/api/admin/newsletter/export", label: "Exporter CSV" }}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:max-w-lg">
        <StatCard label="Abonnés au total" value={total} tone="dark" />
        <StatCard label="Nouveaux (7 jours)" value={lastSevenDays} tone="accent" />
      </div>

      {subscribers.length === 0 ? (
        <AdminEmpty
          title="Aucun abonné pour le moment"
          description="Dès qu'un visiteur s'inscrit à la newsletter, son adresse apparaîtra ici."
        />
      ) : (
        <div className="admin-card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <Mail className="size-4 text-muted" strokeWidth={1.5} />
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Liste des abonnés
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[11px]">
              <thead className="border-b border-line bg-cream-deep/30 text-[9px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Langue</th>
                  <th className="px-4 py-3 font-medium">Inscription</th>
                  <th className="px-4 py-3 text-end font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id} className="hover:bg-cream-deep/15">
                    <td className="px-4 py-3 font-medium">{subscriber.email}</td>
                    <td className="px-4 py-3 uppercase text-muted">
                      {subscriber.locale}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {subscriber.createdAt.toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <DeleteForm
                          action={deleteSubscriber}
                          id={subscriber.id}
                          label="Retirer"
                          confirmMessage={`Retirer ${subscriber.email} de la newsletter ?`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subscribers.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted">
            <Users className="size-3" />
            {subscribers.length} abonné(s)
          </p>
          <Link
            href="/api/admin/newsletter/export"
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
          >
            <Download className="size-3" />
            Télécharger la liste (CSV)
          </Link>
        </div>
      )}
    </div>
  );
}
