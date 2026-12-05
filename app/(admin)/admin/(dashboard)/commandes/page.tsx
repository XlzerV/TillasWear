import Link from "next/link";
import { Download, MapPin, Phone, Search, ShoppingCart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUSES,
  cn,
  formatPrice,
  statusLabels,
  statusStyles,
} from "@/lib/utils";
import { AdminEmpty, AdminPageHeader } from "@/components/admin/ui";
import { OrderStatusBadge } from "@/components/admin/order-status";

export const dynamic = "force-dynamic";

const statuses: string[] = ORDER_STATUSES;

const PAGE_SIZE = 25;

type Props = {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { q, status, page: pageParam } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const statusFilter = status && statuses.includes(status) ? status : undefined;

  const phoneQueries = new Set<string>();
  if (query) {
    phoneQueries.add(query);
    const digits = query.replace(/\D/g, "");
    if (digits.length >= 6) {
      phoneQueries.add(digits);
      if (digits.startsWith("00213")) phoneQueries.add(`0${digits.slice(5)}`);
      else if (digits.startsWith("213")) phoneQueries.add(`0${digits.slice(3)}`);
      else if (digits.startsWith("0")) phoneQueries.add(`213${digits.slice(1)}`);
    }
  }

  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(query
      ? {
          OR: [
            { orderNumber: { contains: query } },
            { fullName: { contains: query } },
            ...Array.from(phoneQueries, (phone) => ({ phone: { contains: phone } })),
          ],
        }
      : {}),
  };

  const [filteredCount, counts] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const requestedPage = Number.parseInt(
    typeof pageParam === "string" ? pageParam : "1",
    10,
  );
  const page = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
    totalPages,
  );

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { items: true },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const countByStatus = new Map(
    counts.map((row) => [row.status, row._count._all]),
  );
  const totalCount = counts.reduce((sum, row) => sum + row._count._all, 0);
  const firstItem = filteredCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, filteredCount);

  function filterHref(nextStatus?: string, nextPage = 1) {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (query) params.set("q", query);
    if (nextPage > 1) params.set("page", String(nextPage));
    const search = params.toString();
    return `/admin/commandes${search ? `?${search}` : ""}`;
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Ventes"
        title="Commandes"
        description="Suivez, confirmez et expédiez vos commandes en paiement à la livraison."
        action={{ href: "/api/admin/orders/export", label: "Exporter CSV" }}
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <Link
          href={filterHref()}
          className={cn(
            "inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] transition-colors",
            !statusFilter
              ? "border-ink bg-ink text-cream"
              : "border-line bg-white text-muted hover:border-ink",
          )}
        >
          Toutes
          <span
            className={cn(
              "tabular-nums",
              !statusFilter ? "text-cream/70" : "text-muted",
            )}
          >
            ({totalCount})
          </span>
        </Link>
        {statuses.map((item) => {
          const active = statusFilter === item;
          const style = statusStyles[item];
          return (
            <Link
              key={item}
              href={filterHref(item)}
              className={cn(
                "inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] transition-colors",
                active
                  ? style?.filterActive ?? "border-ink bg-ink text-cream"
                  : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  active ? "bg-white/80" : style?.dot ?? "bg-muted",
                )}
              />
              {statusLabels[item]}
              <span
                className={cn(
                  "tabular-nums",
                  active ? "text-white/80" : "text-muted",
                )}
              >
                ({countByStatus.get(item) ?? 0})
              </span>
            </Link>
          );
        })}
      </div>

      <form className="mb-4 flex w-full max-w-sm items-center border border-line bg-white">
        <Search className="ms-3 size-4 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="N° commande, nom ou téléphone…"
          className="w-full bg-transparent px-3 py-2.5 text-xs outline-none"
        />
        {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
        <button type="submit" className="px-3 text-[10px] uppercase tracking-[0.1em] text-muted">
          OK
        </button>
      </form>

      {orders.length === 0 ? (
        <AdminEmpty
          title={query || statusFilter ? "Aucune commande trouvée" : "Aucune commande"}
          description={
            query || statusFilter
              ? "Modifiez la recherche ou le filtre de statut."
              : "Les commandes passées sur la boutique apparaîtront ici."
          }
        />
      ) : (
        <div className="admin-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-[12px]">
              <thead className="border-b border-line bg-cream-deep/30 text-[10px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Commande</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Livraison</th>
                  <th className="px-4 py-3 font-medium">Articles</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 text-end font-medium">Détail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-deep/15">
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/commandes/${order.id}`}
                        className="font-semibold hover:text-accent-deep"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="mt-1 text-[10px] text-muted">
                        {order.createdAt.toLocaleDateString("fr-FR", {
                          timeZone: "Africa/Algiers",
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-[13px] font-semibold leading-tight">
                        {order.fullName}
                      </p>
                      <a
                        href={`tel:${order.phone}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-ink"
                      >
                        <Phone className="size-3" />
                        {order.phone}
                      </a>
                    </td>
                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1.5 text-[13px] font-medium leading-tight">
                        <MapPin className="size-3.5 shrink-0 text-muted" />
                        {order.wilayaCode.toString().padStart(2, "0")} —{" "}
                        {order.wilayaName}
                      </p>
                      <p className="mt-1 ps-5 text-[11px] text-muted">
                        {order.commune} ·{" "}
                        <span className="text-ink/70">
                          {order.deliveryType === "home" ? "Domicile" : "Bureau"}
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {order.itemsCount} article(s)
                    </td>
                    <td className="px-4 py-4 font-semibold">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-4 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-4 text-end">
                      <Link
                        href={`/admin/commandes/${order.id}`}
                        className="inline-flex items-center gap-1 border border-line px-2.5 py-1.5 text-[10px] uppercase tracking-[0.06em] hover:border-ink"
                      >
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted">
          <ShoppingCart className="size-3" />
          {filteredCount === 0
            ? "0 commande affichée"
            : `${firstItem}–${lastItem} sur ${filteredCount} commande(s)`}
        </p>
        <Link
          href="/api/admin/orders/export"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <Download className="size-3" />
          Télécharger toutes les commandes (CSV)
        </Link>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          {page > 1 ? (
            <Link
              href={filterHref(statusFilter, page - 1)}
              className="border border-line bg-white px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] hover:border-ink"
            >
              Précédent
            </Link>
          ) : (
            <span className="border border-line bg-white/50 px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] text-muted/50">
              Précédent
            </span>
          )}
          <span className="text-[10px] uppercase tracking-[0.1em] text-muted">
            Page {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={filterHref(statusFilter, page + 1)}
              className="border border-line bg-white px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] hover:border-ink"
            >
              Suivant
            </Link>
          ) : (
            <span className="border border-line bg-white/50 px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] text-muted/50">
              Suivant
            </span>
          )}
        </div>
      )}
    </div>
  );
}
