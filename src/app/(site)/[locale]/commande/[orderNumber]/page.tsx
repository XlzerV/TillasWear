import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Check, Package } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getOrderByNumber } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPrice, whatsappUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/site/social-icons";
import OrderNotFound from "./not-found";

type Props = {
  params: Promise<{ locale: string; orderNumber: string }>;
  searchParams: Promise<{ phone?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return {
    title: t("orderNumber"),
    robots: { index: false, follow: false },
  };
}

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("213") ? `0${digits.slice(3)}` : digits;
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { locale, orderNumber } = await params;
  const { phone } = await searchParams;
  setRequestLocale(locale);
  const order = await getOrderByNumber(orderNumber);
  const t = await getTranslations("order");
  const settings = await getSettings();
  const currency = "DA";

  // Order details require the phone used at checkout (tracking code + phone match).
  if (
    !order ||
    !phone ||
    normalizePhone(phone) !== normalizePhone(order.phone) ||
    normalizePhone(order.phone).length !== 10
  ) {
    return <OrderNotFound />;
  }

  const statusKey = `status${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}`;
  const statusLabel = t(statusKey as "statusNew");
  const deliveryLabel =
    order.deliveryType === "home" ? t("deliveryHome") : t("deliveryDesk");
  const whatsappMessage = `${t("whatsapp")} — ${order.orderNumber}`;

  return (
    <section className="container-wide pb-20 pt-10 sm:pt-14 lg:pb-28">
      <div className="border border-line">
        <div className="grid gap-8 bg-surface p-6 text-cream sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center bg-accent text-ink">
                <Check className="size-5" />
              </span>
              <p className="eyebrow text-cream/60">{t("paymentCod")}</p>
            </div>
            <h1 className="display mt-5 text-[clamp(2.5rem,6vw,5.8rem)]">
              {t("confirmedTitle")}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-cream/60">
              {t("confirmedText", { name: order.fullName.split(" ")[0] })}
            </p>
          </div>
          <div className="border border-cream/15 p-5 lg:col-span-4">
            <p className="text-[9px] uppercase tracking-[0.18em] text-cream/40">
              {t("orderNumber")}
            </p>
            <p className="mt-1 font-display text-2xl tracking-tight text-accent">
              {order.orderNumber}
            </p>
            <p className="mt-4 text-[9px] uppercase tracking-[0.18em] text-cream/40">
              {t("date")}
            </p>
            <p className="mt-1 text-sm">{formatDate(order.createdAt, locale)}</p>
          </div>
        </div>

        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="flex items-center gap-2 font-display text-lg uppercase tracking-tight">
              <Package className="size-4" strokeWidth={1.5} />
              {t("total")}
            </h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="relative size-16 shrink-0 overflow-hidden border border-line bg-surface-2">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid h-full place-items-center font-display text-[8px] text-muted">
                        TW
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase">{item.name}</p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.08em] text-muted">
                      {[item.size, item.color, item.dtf ? "DTF" : ""].filter(Boolean).join(" / ")} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-[11px] font-medium">
                    {formatPrice(item.price * item.quantity, currency)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="ms-auto mt-4 w-full max-w-xs space-y-2 text-[11px]">
              <div className="flex justify-between">
                <span className="text-muted">{t("subtotal")}</span>
                <span>{formatPrice(order.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t("delivery")}</span>
                <span>
                  {order.deliveryFee === 0
                    ? t("free")
                    : formatPrice(order.deliveryFee, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <span>{t("total")}</span>
                <span className="font-display text-lg">
                  {formatPrice(order.total, currency)}
                </span>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="space-y-5 border border-line bg-surface p-5">
              <div>
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                  {t("customer")}
                </p>
                <p className="mt-1 text-sm font-medium">{order.fullName}</p>
                <p className="text-[11px] text-muted">{order.phone}</p>
                {order.email && <p className="text-[11px] text-muted">{order.email}</p>}
              </div>
              <div className="border-t border-line pt-4">
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                  {t("delivery")}
                </p>
                <p className="mt-1 text-[12px] font-medium">
                  {order.wilayaName} — {order.commune}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  {order.address}
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.08em] text-accent">
                  {deliveryLabel}
                </p>
              </div>
              <div className="border-t border-line pt-4">
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                  {t("payment")}
                </p>
                <p className="mt-1 text-[12px] font-medium">{t("paymentCod")}</p>
              </div>
              <div className="border-t border-line pt-4">
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                  {t("status")}
                </p>
                <span className="mt-1 inline-flex border border-accent/30 bg-accent/10 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-accent">
                  {statusLabel}
                </span>
              </div>
              {order.notes && (
                <div className="border-t border-line pt-4">
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    {t("notes")}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    {order.notes}
                  </p>
                </div>
              )}
            </div>

            <a
              href={whatsappUrl(settings.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline mt-3 w-full"
            >
              <WhatsAppIcon className="size-4" />
              {t("whatsapp")}
            </a>
          </aside>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/boutique"
          className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-cream"
        >
          {t("continue")}
          <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
        </Link>
        <p className="text-[9px] uppercase tracking-[0.14em] text-muted">
          {settings.contactEmail}
        </p>
      </div>
    </section>
  );
}
