"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Check, Loader2, Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { ALGERIA_PHONE_REGEX } from "@/lib/algeria";
import { useCart } from "@/components/cart/cart-provider";
import { cn, formatPrice } from "@/lib/utils";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";

type WilayaOption = {
  code: number;
  name: string;
  nameAr: string;
  communes: { code: string; name: string; nameAr: string }[];
};

type DeliveryFee = {
  wilayaCode: number;
  homeFee: number;
  deskFee: number;
  active: boolean;
};

export function CheckoutForm({
  wilayas,
  deliveryFees,
  freeShippingThreshold,
  dtfFee = 500,
}: {
  wilayas: WilayaOption[];
  deliveryFees: DeliveryFee[];
  freeShippingThreshold: number;
  dtfFee?: number;
}) {
  const t = useTranslations("checkout");
  const tc = useTranslations("cart");
  const tp = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const { items, count, subtotal, hydrated, clearCart, setItemDtf } = useCart();
  const currency = "DA";

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    wilayaCode: "",
    commune: "",
    address: "",
    deliveryType: "home" as "home" | "desk",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);

  const selectedWilaya = useMemo(
    () => wilayas.find((wilaya) => String(wilaya.code) === form.wilayaCode),
    [wilayas, form.wilayaCode],
  );
  const communes = selectedWilaya?.communes ?? [];
  const feeRow = deliveryFees.find(
    (fee) => String(fee.wilayaCode) === form.wilayaCode,
  );

  const freeDelivery = count >= freeShippingThreshold;
  const deliveryFee =
    !selectedWilaya || !feeRow
      ? null
      : freeDelivery
        ? 0
        : form.deliveryType === "home"
          ? feeRow.homeFee
          : feeRow.deskFee;
  const deliveryUnavailable = Boolean(selectedWilaya && feeRow && !feeRow.active);
  const total = subtotal + (deliveryFee ?? 0);

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setServerError("");
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 3) next.fullName = t("required");
    if (!ALGERIA_PHONE_REGEX.test(form.phone.replace(/[\s.-]/g, ""))) {
      next.phone = t("invalidPhone");
    }
    if (!form.wilayaCode) next.wilayaCode = t("selectWilaya");
    if (!form.commune) next.commune = t("selectCommune");
    if (form.address.trim().length < 8) next.address = t("required");
    if (deliveryUnavailable) next.wilayaCode = t("noDelivery");
    setErrors(next);

    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      const fieldId = firstKey === "wilayaCode" ? "wilaya" : firstKey;
      const field = document.getElementById(fieldId);
      field?.scrollIntoView({ behavior: "smooth", block: "center" });
      field?.focus({ preventScroll: true });
    }

    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) {
      setServerError(t("checkFields"));
      return;
    }

    setLoading(true);
    setServerError("");
    const token = turnstileToken;
    setTurnstileToken("");
    setTurnstileReset((value) => value + 1);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          turnstileToken: token,
          wilayaCode: Number(form.wilayaCode),
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            dtf: item.dtf,
          })),
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.orderNumber) {
        clearCart();
        router.push(
          `/commande/${encodeURIComponent(data.orderNumber)}?phone=${encodeURIComponent(form.phone.trim())}`,
        );
      } else if (response.status === 429) {
        setServerError(t("orderError"));
      } else {
        setServerError(data.error || t("orderError"));
      }
    } catch {
      setServerError(t("orderError"));
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="container-wide py-24">
        <div className="h-80 animate-pulse bg-surface-2" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container-wide flex min-h-[65vh] flex-col justify-center py-16">
        <p className="eyebrow">TillasWear</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,6vw,5.5rem)] text-cream">
          {t("emptyCart")}
        </h1>
        <p className="mt-4 max-w-md text-sm text-muted">{t("emptyCartText")}</p>
        <Link href="/boutique" className="btn btn-solid mt-7 w-fit">
          {t("backToShop")}
          <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
        </Link>
      </section>
    );
  }

  return (
    <section className="container-wide pb-20 pt-10 sm:pt-14 lg:pb-28">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="display mt-3 text-[clamp(3rem,9vw,8rem)] text-cream">
          {t("title")}
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-10 lg:col-span-7">
          <fieldset>
            <legend className="mb-5 flex w-full items-center justify-between border-b border-line pb-3">
              <span className="display text-lg text-cream">
                <span className="me-2 text-[10px] text-accent">01</span>
                {t("contact")}
              </span>
              <span className="text-[9px] uppercase tracking-[0.14em] text-muted">
                COD — DA
              </span>
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="fullName">
                  {t("fullName")} *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) => setField("fullName", event.target.value)}
                  className={cn("field", errors.fullName && "border-danger")}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? "fullName-error" : undefined}
                />
                {errors.fullName && (
                  <p id="fullName-error" className="mt-1 text-[10px] text-danger">
                    {errors.fullName}
                  </p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="phone">
                  {t("phone")} *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="05 55 00 00 00"
                  value={form.phone}
                  onChange={(event) => setField("phone", event.target.value)}
                  className={cn("field", errors.phone && "border-danger")}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
                />
                {errors.phone ? (
                  <p id="phone-error" className="mt-1 text-[10px] text-danger">
                    {errors.phone}
                  </p>
                ) : (
                  <p id="phone-hint" className="mt-1 text-[10px] text-muted">
                    {t("phoneHint")}
                  </p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="email">
                  {t("email")}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                  className="field"
                />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-5 flex w-full items-center justify-between border-b border-line pb-3">
              <span className="display text-lg text-cream">
                <span className="me-2 text-[10px] text-accent">02</span>
                {t("shipping")}
              </span>
              <span className="text-[9px] uppercase tracking-[0.14em] text-muted">
                {wilayas.length} wilayas
              </span>
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="wilaya">
                  {t("wilaya")} *
                </label>
                <select
                  id="wilaya"
                  name="wilaya"
                  autoComplete="address-level1"
                  value={form.wilayaCode}
                  onChange={(event) => {
                    setForm((current) => ({
                      ...current,
                      wilayaCode: event.target.value,
                      commune: "",
                    }));
                    setErrors((current) => ({
                      ...current,
                      wilayaCode: "",
                      commune: "",
                    }));
                    setServerError("");
                  }}
                  className={cn("field", errors.wilayaCode && "border-danger")}
                  aria-invalid={Boolean(errors.wilayaCode)}
                >
                  <option value="">{t("selectWilaya")}</option>
                  {wilayas.map((wilaya) => (
                    <option key={wilaya.code} value={wilaya.code}>
                      {String(wilaya.code).padStart(2, "0")} —{" "}
                      {locale === "ar" ? wilaya.nameAr : wilaya.name}
                    </option>
                  ))}
                </select>
                {errors.wilayaCode && (
                  <p className="mt-1 text-[10px] text-danger">{errors.wilayaCode}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="commune">
                  {t("commune")} *
                </label>
                <select
                  id="commune"
                  name="commune"
                  autoComplete="address-level2"
                  value={form.commune}
                  onChange={(event) => setField("commune", event.target.value)}
                  disabled={!selectedWilaya}
                  className={cn("field", errors.commune && "border-danger")}
                  aria-invalid={Boolean(errors.commune)}
                >
                  <option value="">
                    {selectedWilaya ? t("selectCommune") : t("selectWilaya")}
                  </option>
                  {communes.map((commune) => (
                    <option key={commune.code} value={commune.code}>
                      {locale === "ar" ? commune.nameAr : commune.name}
                    </option>
                  ))}
                </select>
                {errors.commune && (
                  <p className="mt-1 text-[10px] text-danger">{errors.commune}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">
                  {t("address")} *
                </label>
                <textarea
                  id="address"
                  name="address"
                  autoComplete="street-address"
                  rows={3}
                  value={form.address}
                  onChange={(event) => setField("address", event.target.value)}
                  placeholder={t("addressHint")}
                  className={cn("field resize-none", errors.address && "border-danger")}
                  aria-invalid={Boolean(errors.address)}
                />
                {errors.address && (
                  <p className="mt-1 text-[10px] text-danger">{errors.address}</p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <p className="label">{t("deliveryType")} *</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(["home", "desk"] as const).map((type) => {
                  const active = form.deliveryType === type;
                  const price = feeRow
                    ? freeDelivery
                      ? 0
                      : type === "home"
                        ? feeRow.homeFee
                        : feeRow.deskFee
                    : null;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setField("deliveryType", type)}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center justify-between border p-3 text-start transition-colors",
                        active
                          ? "border-cream bg-cream text-ink"
                          : "border-line text-cream/70 hover:border-cream/50 hover:text-cream",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid size-4 place-items-center rounded-full border",
                            active ? "border-accent bg-accent" : "border-current",
                          )}
                        >
                          {active && <Check className="size-2.5 text-ink" />}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
                          {t(type)}
                        </span>
                      </span>
                      <span className="text-[10px] tabular-nums">
                        {price === null
                          ? "—"
                          : price === 0
                            ? t("freeDelivery")
                            : formatPrice(price, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {deliveryUnavailable && (
                <p className="mt-2 text-[10px] text-danger">{t("noDelivery")}</p>
              )}
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="notes">
                {t("notes")}
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={(event) => setField("notes", event.target.value)}
                placeholder={t("notesPlaceholder")}
                className="field resize-none"
                maxLength={800}
              />
            </div>
          </fieldset>

          <div className="flex items-start gap-3 border border-accent/30 bg-accent/5 p-4">
            <Lock className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.5} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em]">
                {t("cod")}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{t("codText")}</p>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="display text-lg text-cream">
                {t("summary")}
              </h2>
              <span className="text-[9px] uppercase tracking-[0.12em] text-muted">
                {t("orderSummaryItems", { count })}
              </span>
            </div>

            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-4">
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
                    <span className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center bg-ink text-[9px] text-cream">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold uppercase">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.06em] text-muted">
                      {[item.size, item.color].filter(Boolean).join(" / ")}
                    </p>
                    {item.dtfEnabled !== false && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(() => {
                          const itemDtfFee = item.dtfFee ?? dtfFee;
                          return (
                            <>
                              <button
                                type="button"
                                onClick={() => setItemDtf(item.key, true, itemDtfFee)}
                                aria-pressed={item.dtf}
                                className={cn(
                                  "rounded border px-2 py-1 text-[9px] uppercase tracking-[0.06em] transition-colors",
                                  item.dtf
                                    ? "border-accent bg-accent/15 text-cream"
                                    : "border-line text-muted hover:text-cream",
                                )}
                              >
                                {tp("dtfWith")}
                                {itemDtfFee > 0 && ` (+${itemDtfFee} DA)`}
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemDtf(item.key, false, itemDtfFee)}
                                aria-pressed={!item.dtf}
                                className={cn(
                                  "rounded border px-2 py-1 text-[9px] uppercase tracking-[0.06em] transition-colors",
                                  !item.dtf
                                    ? "border-accent bg-accent/15 text-cream"
                                    : "border-line text-muted hover:text-cream",
                                )}
                              >
                                {tp("dtfWithout")}
                              </button>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] font-medium">
                    {formatPrice((item.unitPrice ?? item.price) * item.quantity, currency)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 border-y border-line py-4 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">{t("subtotal")}</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">{t("deliveryFee")}</span>
                <span className={freeDelivery ? "font-medium text-success" : ""}>
                  {deliveryFee === null
                    ? "—"
                    : deliveryFee === 0
                      ? t("freeDelivery")
                      : formatPrice(deliveryFee, currency)}
                </span>
              </div>
              {freeDelivery && (
                <p className="text-[10px] text-success">{tc("freeUnlocked")}</p>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
                {t("total")}
              </span>
              <span className="font-display text-2xl tracking-[0.04em] text-cream">
                {formatPrice(deliveryUnavailable ? subtotal : total, currency)}
              </span>
            </div>

            {serverError && (
              <div
                className="mt-4 flex items-start gap-2 border border-danger/25 bg-danger/5 p-3 text-[11px] text-danger"
                role="alert"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                {serverError}
              </div>
            )}

            <div className="mt-4">
              <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={turnstileReset} />
            </div>
            <button
              type="submit"
              disabled={loading || deliveryUnavailable}
              className="btn btn-solid mt-5 w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("processing")}
                </>
              ) : (
                <>
                  {t("placeOrder")}
                  <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
                </>
              )}
            </button>
            <p className="mt-3 text-center text-[9px] leading-relaxed text-muted">
              {t("terms")}
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
