"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { productName } from "@/lib/localize";
import type { StoreProduct } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

export function AddToCart({
  product,
  dtfEnabled = false,
  dtfFee = 500,
}: {
  product: StoreProduct;
  dtfEnabled?: boolean;
  dtfFee?: number;
}) {
  const t = useTranslations("product");
  const tc = useTranslations("cart");
  const locale = useLocale();
  const router = useRouter();
  const { addItem } = useCart();
  const currency = "DA";
  const name = productName(product, locale);

  const [size, setSize] = useState(product.sizesList.length === 1 ? product.sizesList[0] : "");
  const [color, setColor] = useState(
    product.colorsList.length === 1 ? product.colorsList[0] : "",
  );
  const [dtf, setDtf] = useState(dtfEnabled);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");

  const unitPrice = product.price + (dtfEnabled && dtf ? dtfFee : 0);

  const soldOut = product.stock <= 0;

  function validate() {
    if (soldOut) return false;
    if (product.sizesList.length > 0 && !size) {
      setError(t("selectSize"));
      return false;
    }
    if (product.colorsList.length > 0 && !color) {
      setError(t("selectColor"));
      return false;
    }
    setError("");
    return true;
  }

  function add(redirect?: boolean) {
    if (!validate()) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name,
      price: product.price,
      unitPrice,
      image: product.imagesList[0] ?? "",
      size,
      color,
      dtf: dtfEnabled && dtf,
      dtfEnabled,
      dtfFee: dtfEnabled ? dtfFee : null,
      quantity,
      stock: product.stock,
    });
    if (redirect) {
      router.push("/checkout");
    }
  }

  function orderNow() {
    if (!validate()) {
      document
        .getElementById("size-selector")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add(true);
  }

  return (
    <>
      <div className="mt-7 space-y-6">
        {product.sizesList.length > 0 && (
          <fieldset id="size-selector" className="scroll-mt-28">
            <div className="flex items-center justify-between">
              <legend className="label !mb-0">{t("sizes")}</legend>
              {size && (
                <span className="text-[10px] uppercase tracking-[0.14em] text-gold">
                  {size}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {product.sizesList.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSize(item);
                    setError("");
                  }}
                  aria-pressed={size === item}
                  className={cn(
                    "grid h-10 min-w-11 place-items-center rounded-lg border px-3 text-[11px] font-medium uppercase transition-colors duration-300",
                    size === item
                      ? "border-gold bg-gold text-obsidian"
                      : "border-hairline text-white/75 hover:border-white/40 hover:text-white",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {product.colorsList.length > 0 && (
          <fieldset>
            <legend className="label">{t("colors")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colorsList.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setColor(item);
                    setError("");
                  }}
                  aria-pressed={color === item}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.1em] transition-colors duration-300",
                    color === item
                      ? "border-gold bg-gold text-obsidian"
                      : "border-hairline text-white/60 hover:border-white/40 hover:text-white",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {dtfEnabled && (
        <fieldset id="dtf-selector">
          <legend className="label">{t("dtfLabel")}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {[
              {
                value: true,
                label: t("dtfWith"),
                hint:
                  dtfFee > 0
                    ? t("dtfSupplement", { price: formatPrice(dtfFee, currency) })
                    : `${t("dtfFree")} — ${formatPrice(product.price, currency)}`,
              },
              { value: false, label: t("dtfWithout"), hint: formatPrice(product.price, currency) },
            ].map((option) => {
              const active = dtf === option.value;
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => setDtf(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-[10px] border px-3 py-2.5 text-start transition-colors duration-300",
                    active
                      ? "border-gold bg-white/10 text-white"
                      : "border-hairline text-white/70 hover:border-white/40 hover:text-white",
                  )}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em]">
                    {option.label}
                  </span>
                  <span className="text-[10px] text-white/55">{option.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
        )}

        <div>
          <p className="label">{t("quantity")}</p>
          <div className="flex w-fit items-center rounded-lg border border-hairline">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity <= 1 || soldOut}
              className="grid size-10 place-items-center rounded-s-lg text-white/70 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-30"
              aria-label="−"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-10 text-center text-sm tabular-nums text-white">{quantity}</span>
            <button
              type="button"
              onClick={() =>
                setQuantity((value) =>
                  Math.min(product.stock > 0 ? product.stock : 99, value + 1),
                )
              }
              disabled={soldOut || (product.stock > 0 && quantity >= product.stock)}
              className="grid size-10 place-items-center rounded-e-lg text-white/70 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-30"
              aria-label="+"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>

        {error && (
          <p
            className="border-s border-danger ps-2.5 text-[11px] font-medium text-danger"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => add()}
            disabled={soldOut}
            className="btn-primary w-full"
          >
            <ShoppingBag className="size-4" strokeWidth={1.5} />
            {soldOut ? t("outOfStock") : t("addToCart")}
          </button>
          <button
            type="button"
            onClick={() => add(true)}
            disabled={soldOut}
            className="glass-btn w-full"
          >
            {t("buyNow")}
          </button>
        </div>

        <p className="sr-only" aria-live="polite">
          {tc("itemAdded")}
        </p>

        <div className="grid grid-cols-2 gap-3 border-y border-hairline py-4">
          <div className="flex items-start gap-2">
            <Truck className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white">
                {t("deliveryInfo")}
              </p>
              <p className="mt-0.5 text-[10px] text-white/60">toutes les wilayas</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ShoppingBag className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white">
                {t("cod")}
              </p>
              <p className="mt-0.5 text-[10px] text-white/60">DZD</p>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-obsidian/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
        {error && (
          <p className="mb-2 text-[10px] font-medium text-danger" role="alert">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="tagline text-[7px] text-gold">{t("label")}</p>
            <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.06em] text-white">
              {name}
            </p>
          </div>
          <p className="ms-auto hidden shrink-0 text-[11px] text-white/80 sm:block">
            {formatPrice(unitPrice, currency)}
          </p>
          <button
            type="button"
            onClick={orderNow}
            disabled={soldOut}
            className="btn-primary ms-auto min-h-11 shrink-0 rounded-lg px-4 text-[9px] sm:ms-0"
          >
            {soldOut ? t("outOfStock") : t("order")}
          </button>
        </div>
      </div>
    </>
  );
}
