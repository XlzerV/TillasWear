import Link from "next/link";
import {
  ArrowUpRight,
  Package,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDashboardStats } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { AdminPageHeader, AdminEmpty, StatCard } from "@/components/admin/ui";
import { OrderStatusBadge } from "@/components/admin/order-status";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();
  const recentOrders = await prisma.order
    .findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { items: true } })
    .catch(() => []);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Vue d'ensemble"
        title="Tableau de bord"
        description="Les chiffres essentiels de votre boutique TillasWear."
        action={{ href: "/admin/produits/nouveau", label: "Ajouter un produit" }}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Commandes aujourd'hui"
          value={stats.ordersToday}
          helper={`${stats.newOrders} nouvelle(s) à traiter`}
          tone="dark"
        />
        <StatCard
          label="Chiffre d'affaires"
          value={formatPrice(stats.revenue)}
          helper="Hors annulées et retours"
        />
        <StatCard
          label="Commandes totales"
          value={stats.totalOrders}
          helper="Depuis l'ouverture"
        />
        <StatCard
          label="Abonnés newsletter"
          value={stats.subscribers}
          helper={`${stats.products} produit(s) en catalogue`}
          tone="accent"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-8">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="flex items-center gap-2 font-display text-base uppercase tracking-tight">
              <ShoppingCart className="size-4" strokeWidth={1.5} />
              Dernières commandes
            </h2>
            <Link
              href="/admin/commandes"
              className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-muted hover:text-ink"
            >
              Tout voir <ArrowUpRight className="size-3" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-muted">
                Aucune commande pour le moment. Partagez votre boutique pour recevoir
                vos premières commandes.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="border-b border-line bg-cream-deep/30 text-[9px] uppercase tracking-[0.1em] text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Commande</th>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Wilaya</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream-deep/20">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/commandes/${order.id}`}
                          className="font-medium hover:text-accent-deep"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[9px] text-muted">
                          {order.itemsCount} article(s)
                        </p>
                      </td>
                      <td className="px-4 py-3">{order.fullName}</td>
                      <td className="px-4 py-3">{order.wilayaName}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6 xl:col-span-4">
          <section className="admin-card p-5">
            <h2 className="flex items-center gap-2 font-display text-base uppercase tracking-tight">
              <Package className="size-4" strokeWidth={1.5} />
              Meilleures ventes
            </h2>
            {stats.topItems.length === 0 ? (
              <p className="mt-4 text-sm text-muted">
                Les produits les plus vendus apparaîtront ici.
              </p>
            ) : (
              <ol className="mt-4 space-y-3">
                {stats.topItems.map((item, index) => (
                  <li key={item.name} className="flex items-center gap-3">
                    <span className="text-[10px] text-accent-deep">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 truncate text-[11px]">{item.name}</span>
                    <span className="text-[10px] text-muted">× {item.quantity}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="admin-card p-5">
            <h2 className="font-display text-base uppercase tracking-tight">
              Actions rapides
            </h2>
            <div className="mt-4 grid gap-2">
              <Link
                href="/admin/produits/nouveau"
                className="flex items-center justify-between border border-line px-3 py-2.5 text-[11px] transition-colors hover:border-ink"
              >
                <span className="flex items-center gap-2">
                  <Plus className="size-3.5" />
                  Nouveau produit
                </span>
                <ArrowUpRight className="size-3" />
              </Link>
              <Link
                href="/admin/collections/nouvelle"
                className="flex items-center justify-between border border-line px-3 py-2.5 text-[11px] transition-colors hover:border-ink"
              >
                <span className="flex items-center gap-2">
                  <Plus className="size-3.5" />
                  Nouvelle collection
                </span>
                <ArrowUpRight className="size-3" />
              </Link>
              <Link
                href="/admin/newsletter"
                className="flex items-center justify-between border border-line px-3 py-2.5 text-[11px] transition-colors hover:border-ink"
              >
                <span className="flex items-center gap-2">
                  <Users className="size-3.5" />
                  Abonnés newsletter
                </span>
                <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </section>
        </div>
      </div>

      {stats.products === 0 && (
        <div className="mt-6">
          <AdminEmpty
            title="Votre boutique attend sa première pièce"
            description="Ajoutez un produit avec ses photos, tailles et stock pour ouvrir la boutique."
            action={{ href: "/admin/produits/nouveau", label: "Créer le premier produit" }}
          />
        </div>
      )}
    </div>
  );
}
