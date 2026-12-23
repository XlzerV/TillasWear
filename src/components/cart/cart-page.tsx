"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils";
import { useCart } from "./cart-provider";

export function CartPage({ freeShippingThreshold = 3 }: { freeShippingThreshold?: number }) {
  const t = useTranslations("cart");
  const tc = useTranslations("checkout");
  const locale = useLocale();
  const currency = "DA";
  const { items, count, subtotal, hydrated, updateQuantity, removeItem } = useCart();

  if (!hydrated) {
    return (
      <div className="container-wide py-24">
        <div className="h-6 w-40 animate-pulse bg-surface-2" />
        <div className="mt-8 h-40 animate-pulse bg-surface-2" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container-wide flex min-h-[65vh] flex-col justify-center py-16">
        <p className="eyebrow">TillasWear</p>
        <div className="mt-5 grid gap-8 border-y border-line py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex size-24 items-center justify-center border border-line">
              <ShoppingBag className="size-9 text-line" strokeWidth={1} />
            </div>
          </div>
          <div className="lg:col-span-7">
            <h1 className="display text-[clamp(2.5rem,6vw,5.5rem)]">{t("empty")}</h1>
            <p className="mt-4 max-w-md text-sm text-muted">{t("emptyText")}</p>
            <Link href="/boutique" className="btn btn-solid mt-7">
              {t("continue")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const remaining = Math.max(0, freeShippingThreshold - count);

  return (
    <section className="container-wide pb-20 pt-10 sm:pt-14 lg:pb-28">
      <div className="flex items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">TillasWear</p>
          <h1 className="display mt-3 text-[clamp(3rem,9vw,8rem)] text-cream">
            {t("title")}
          </h1>
        </div>
        <p className="pb-2 text-[10px] uppercase tracking-[0.14em] text-muted">
          {t("items", { count })}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <div
            className={`mb-6 border p-3 text-[11px] ${
              remaining === 0
                ? "border-success/20 bg-success/5 text-success"
                : "border-line bg-surface text-muted"
            }`}
          >
            {remaining === 0 ? t("freeUnlocked") : t("freeProgress", { count: remaining })}
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 py-5 sm:gap-6 sm:py-6">
                <Link
                  href={`/produit/${item.slug}`}
                  className="relative size-28 shrink-0 overflow-hidden border border-line bg-surface-2 sm:size-36"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="144px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="grid h-full place-items-center font-display text-xs text-muted">
                      TW
                    </span>
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/produit/${item.slug}`}
                        className="text-[12px] font-medium uppercase tracking-[0.03em] text-cream transition-colors hover:text-accent sm:text-sm"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-muted">
                        {item.size && `${t("size")} ${item.size}`}
                        {item.size && item.color && " / "}
                        {item.color && `${t("color")} ${item.color}`}
                        {item.dtf && " / DTF"}
                      </p>
                    </div>
                    <p className="text-[12px] font-medium sm:text-sm">
                      {formatPrice((item.unitPrice ?? item.price) * item.quantity, currency)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center border border-line">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="grid size-8 place-items-center text-muted transition-colors hover:bg-surface-2 hover:text-cream disabled:opacity-30"
                        aria-label="−"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-8 text-center text-[11px] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={item.stock > 0 && item.quantity >= item.stock}
                        className="grid size-8 place-items-center text-muted transition-colors hover:bg-surface-2 hover:text-cream disabled:opacity-30"
                        aria-label="+"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-danger"
                    >
                      <Trash2 className="size-3.5" strokeWidth={1.5} />
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <Link
            href="/boutique"
            className="mt-6 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-cream"
          >
            <ArrowLeft className="size-3.5 rtl:rotate-180" strokeWidth={1.5} />
            {t("continue")}
          </Link>
        </div>

        <aside className="lg:col-span-4">
          <div className="border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="display text-lg text-cream">{t("drawerTitle")}</h2>
            <div className="mt-5 space-y-3 border-y border-line py-4 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">{t("subtotal")}</span>
                <span className="font-medium">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">{t("delivery")}</span>
                <span className="text-muted">{t("deliveryCalculated")}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
                {tc("total")}
              </span>
              <span className="font-display text-xl">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            <Link href="/checkout" className="btn btn-solid mt-5 w-full">
              {t("checkout")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
            <p className="mt-3 text-center text-[9px] uppercase tracking-[0.1em] text-muted">
              {tc("cod")}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
