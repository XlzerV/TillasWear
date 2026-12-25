import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice, whatsappUrl } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/ui";
import {
  OrderStatusBadge,
  OrderStatusStepper,
} from "@/components/admin/order-status";
import { OrderStatusForm } from "./status-form";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function AdminOrderDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) notFound();

  const whatsappMessage = `Bonjour ${order.fullName}, concernant votre commande ${order.orderNumber} chez TillasWear :`;

  return (
    <div>
      <Link
        href="/admin/commandes"
        className="mb-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3" />
        Retour aux commandes
      </Link>

      <AdminPageHeader
        eyebrow="Commande"
        title={order.orderNumber}
        description={`Passée le ${order.createdAt.toLocaleDateString("fr-FR", {
          timeZone: "Africa/Algiers",
          day: "2-digit",
          month: "long",
          year: "numeric",
        })} à ${order.createdAt.toLocaleTimeString("fr-FR", {
          timeZone: "Africa/Algiers",
          hour: "2-digit",
          minute: "2-digit",
        })}`}
      />

      {saved === "1" && (
        <div className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          Statut de la commande mis à jour.
        </div>
      )}

      {error === "stock" && (
        <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          Impossible de réactiver cette commande : le stock disponible est
          insuffisant. Vérifiez le stock des articles avant de changer le statut.
        </div>
      )}

      {error === "conflict" && (
        <div className="mb-5 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Cette commande a été modifiée entre-temps. Vérifiez son statut avant de
          réessayer.
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="admin-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm uppercase tracking-tight">
                  Articles
                </h2>
                <span className="text-[10px] text-muted">
                  {order.itemsCount} article(s)
                </span>
              </div>
              <OrderStatusBadge status={order.status} size="md" />
            </div>

            <div className="divide-y divide-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3 px-4 py-4 sm:px-5">
                  <div className="relative size-16 shrink-0 overflow-hidden border border-line bg-cream-deep">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid h-full place-items-center font-display text-[10px] text-muted">
                        TW
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {[item.size, item.color, item.dtf ? "DTF" : ""].filter(Boolean).join(" · ") ||
                        "Taille unique"}
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-[12px] font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-line px-4 py-4 text-[11px] sm:px-5">
              <div className="flex justify-between text-muted">
                <span>Sous-total</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>
                  Livraison —{" "}
                  {order.deliveryType === "home" ? "à domicile" : "au bureau"}
                </span>
                <span>
                  {order.deliveryFee === 0 ? "Gratuite" : formatPrice(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-sm font-semibold">
                <span>Total à encaisser</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="admin-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="font-display text-sm uppercase tracking-tight">
                  Statut de la commande
                </h2>
                <div className="mt-2">
                  <OrderStatusStepper status={order.status} />
                </div>
              </div>
              <OrderStatusBadge status={order.status} size="md" />
            </div>

            <OrderStatusForm
              orderId={order.id}
              currentStatus={order.status}
            />
          </section>
        </div>

        <div className="space-y-5">
          <section className="admin-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-base uppercase tracking-tight">
              <User className="size-4" strokeWidth={1.5} />
              Client
            </h2>

            <p className="mt-4 text-xl font-semibold leading-tight">
              {order.fullName}
            </p>

            <dl className="mt-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center border border-line bg-cream-deep/40 text-muted">
                  <Phone className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Téléphone
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${order.phone}`}
                      className="text-sm font-medium hover:text-accent-deep"
                    >
                      {order.phone}
                    </a>
                  </dd>
                </div>
              </div>

              {order.email && (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center border border-line bg-cream-deep/40 text-muted">
                    <Mail className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Email
                    </dt>
                    <dd className="mt-0.5 break-all">
                      <a
                        href={`mailto:${order.email}`}
                        className="text-sm font-medium hover:text-accent-deep"
                      >
                        {order.email}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <div className="mt-5 grid gap-2.5">
              <a
                href={whatsappUrl(order.phone, whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline !min-h-11 !text-[11px] !border-emerald-700/60 !text-emerald-900 hover:!bg-emerald-700 hover:!border-emerald-700 hover:!text-white"
              >
                <MessageCircle className="size-4" />
                Contacter sur WhatsApp
              </a>
              <a
                href={`tel:${order.phone}`}
                className="btn btn-ghost !min-h-11 !text-[11px]"
              >
                <Phone className="size-4" />
                Appeler le client
              </a>
            </div>
          </section>

          <section className="admin-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-base uppercase tracking-tight">
              <Truck className="size-4" strokeWidth={1.5} />
              Livraison
            </h2>

            <div className="mt-4 flex items-center gap-3 border border-line bg-cream-deep/40 px-3 py-2.5">
              <Truck className="size-4 shrink-0 text-accent-deep" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Mode
                </p>
                <p className="text-sm font-semibold">
                  {order.deliveryType === "home"
                    ? "Livraison à domicile"
                    : "Retrait au bureau"}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center border border-line bg-cream-deep/40 text-muted">
                  <MapPin className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Wilaya · Commune
                  </dt>
                  <dd className="mt-0.5">
                    <span className="block text-sm font-medium">
                      {order.wilayaCode.toString().padStart(2, "0")} —{" "}
                      {order.wilayaName}
                    </span>
                    <span className="block text-sm text-muted">
                      {order.commune}
                    </span>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-4 border-t border-line pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Adresse
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed">
                {order.address}
              </p>
            </div>
          </section>

          {order.notes && (
            <section className="admin-card p-4 sm:p-5">
              <h2 className="font-display text-sm uppercase tracking-tight">
                Notes du client
              </h2>
              <p className="mt-2 whitespace-pre-line text-[11px] text-muted">
                {order.notes}
              </p>
            </section>
          )}

          <section className="admin-card p-4 text-[10px] text-muted sm:p-5">
            <p>Référence interne : {order.id}</p>
            <p className="mt-1">
              Dernière mise à jour :{" "}
              {order.updatedAt.toLocaleDateString("fr-FR", {
                timeZone: "Africa/Algiers",
              })}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
