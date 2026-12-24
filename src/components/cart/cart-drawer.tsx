"use client";

import Image from "next/image";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils";
import { useCart } from "./cart-provider";

export function CartDrawer({ freeShippingThreshold = 3 }: { freeShippingThreshold?: number }) {
  const t = useTranslations("cart");
  const tn = useTranslations("nav");
  const locale = useLocale();
  const currency = "DA";
  const {
    items,
    count,
    subtotal,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  const remaining = Math.max(0, freeShippingThreshold - count);
  const progress = Math.min(100, (count / freeShippingThreshold) * 100);

  return (
    <>
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`fixed inset-0 z-[80] bg-ink/50 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("drawerTitle")}
        aria-hidden={!isOpen}
        inert={!isOpen}
        data-open={isOpen}
        className="cart-panel fixed inset-y-0 end-0 z-[81] flex w-full max-w-md flex-col border-s border-line bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow">TillasWear</p>
            <h2 className="display mt-2 text-lg text-cream">
              {t("drawerTitle")}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={tn("close")}
            className="grid size-9 place-items-center border border-line text-cream/70 transition-colors hover:border-cream hover:bg-cream hover:text-ink"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-line px-5 py-3">
          <p className="text-[11px] text-muted">
            {remaining > 0
              ? t("freeProgress", { count: remaining })
              : t("freeUnlocked")}
          </p>
          <div className="mt-2 h-px w-full bg-surface-2">
            <div
              className="h-full bg-accent transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="mb-5 size-10 text-line" strokeWidth={1} />
              <p className="display text-lg text-cream">{t("empty")}</p>
              <p className="mt-2 max-w-[240px] text-sm text-muted">{t("emptyText")}</p>
              <Link href="/boutique" onClick={closeCart} className="btn btn-outline mt-6">
                {t("continue")}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <Link
                    href={`/produit/${item.slug}`}
                    onClick={closeCart}
                    className="relative size-24 shrink-0 overflow-hidden border border-line bg-surface-2"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid h-full place-items-center font-display text-[10px] text-muted">
                        TW
                      </span>
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/produit/${item.slug}`}
                        onClick={closeCart}
                        className="text-[12px] font-medium uppercase leading-tight tracking-[0.04em] text-cream transition-colors hover:text-accent"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`${t("remove")} — ${item.name}`}
                        className="text-muted transition-colors hover:text-danger"
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-muted">
                      {[item.size, item.color].filter(Boolean).join(" / ")}
                      {item.dtf ? " · DTF" : ""}
                    </p>
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <div className="flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="grid size-7 place-items-center text-muted transition-colors hover:bg-surface-2 hover:text-cream disabled:opacity-30"
                          aria-label="−"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-7 text-center text-[11px] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          disabled={item.stock > 0 && item.quantity >= item.stock}
                          className="grid size-7 place-items-center text-muted transition-colors hover:bg-surface-2 hover:text-cream disabled:opacity-30"
                          aria-label="+"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <p className="text-[12px] font-semibold">
                        {formatPrice((item.unitPrice ?? item.price) * item.quantity, currency)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-5 py-5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em]">
              <span className="text-muted">{t("subtotal")}</span>
              <span className="font-semibold">{formatPrice(subtotal, currency)}</span>
            </div>
            <p className="mt-2 text-[10px] text-muted">{t("deliveryCalculated")}</p>
            <div className="mt-4 grid gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn btn-solid w-full"
              >
                {t("checkout")}
              </Link>
              <Link
                href="/panier"
                onClick={closeCart}
                className="btn btn-ghost w-full"
              >
                {t("viewCart")}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
