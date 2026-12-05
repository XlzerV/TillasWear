"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { categoryLabel } from "@/lib/localize";
import { cn } from "@/lib/utils";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export function ShopFilters({
  categories,
  resultCount,
}: {
  categories: string[];
  resultCount: number;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const category = searchParams.get("category") ?? "";
  const size = searchParams.get("size") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const minPrice = searchParams.get("min") ?? "";
  const maxPrice = searchParams.get("max") ?? "";
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  useEffect(() => {
    setMin(minPrice);
    setMax(maxPrice);
  }, [minPrice, maxPrice]);

  const activeCount = useMemo(
    () =>
      ["category", "size", "min", "max"].filter((key) => searchParams.get(key)).length,
    [searchParams],
  );

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handlePrice(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (min) params.set("min", min);
    else params.delete("min");
    if (max) params.set("max", max);
    else params.delete("max");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setOpen(false);
  }

  function clearAll() {
    setMin("");
    setMax("");
    router.replace(pathname, { scroll: false });
    setOpen(false);
  }

  const filterContent = (idPrefix: string) => (
    <div className="space-y-8 lg:grid lg:grid-cols-3 lg:gap-10 lg:space-y-0">
      <div>
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em]">
          {t("category")}
        </h2>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => update("category", "")}
            className={cn(
              "block w-full text-start text-[12px] transition-colors hover:text-cream",
              !category ? "font-medium text-cream" : "text-muted",
            )}
          >
            {t("all")}
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => update("category", item)}
              className={cn(
                "block w-full text-start text-[12px] transition-colors hover:text-cream",
                category === item ? "font-medium text-cream" : "text-muted",
              )}
            >
              {categoryLabel(item, locale)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em]">
          {t("size")}
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SIZES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => update("size", size === item ? "" : item)}
              className={cn(
                "grid h-8 min-w-9 place-items-center border px-2 text-[10px] font-medium transition-colors",
                size === item
                  ? "border-cream bg-cream text-ink"
                  : "border-line text-muted hover:border-cream/60 hover:text-cream",
              )}
              aria-pressed={size === item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handlePrice}>
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em]">
          {t("price")} — {locale === "ar" ? "دج" : "DA"}
        </h2>
        <div className="mt-3 flex items-center gap-2">
          <label className="sr-only" htmlFor={`${idPrefix}-min`}>
            {t("min")}
          </label>
          <input
            id={`${idPrefix}-min`}
            type="number"
            min="0"
            inputMode="numeric"
            value={min}
            onChange={(event) => setMin(event.target.value)}
            placeholder={t("min")}
            className="field h-9 py-1.5 text-[11px]"
          />
          <span className="text-line">—</span>
          <label className="sr-only" htmlFor={`${idPrefix}-max`}>
            {t("max")}
          </label>
          <input
            id={`${idPrefix}-max`}
            type="number"
            min="0"
            inputMode="numeric"
            value={max}
            onChange={(event) => setMax(event.target.value)}
            placeholder={t("max")}
            className="field h-9 py-1.5 text-[11px]"
          />
        </div>
        <button type="submit" className="btn btn-solid mt-3 w-full !min-h-9 !py-2 text-[9px]">
          {t("apply")}
        </button>
      </form>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted underline decoration-line underline-offset-4 transition-colors hover:text-cream"
        >
          <X className="size-3" />
          {t("clear")}
        </button>
      )}
    </div>
  );

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4 border-y border-line py-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] lg:hidden"
        >
          <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
          {t("filter")}
          {activeCount > 0 && (
            <span className="grid size-4 place-items-center bg-accent text-[9px] text-ink">
              {activeCount}
            </span>
          )}
        </button>
        <p className="hidden text-[10px] uppercase tracking-[0.12em] text-muted lg:block">
          {t("results", { count: resultCount })}
        </p>
        <div className="flex items-center gap-2">
          <label
            htmlFor="sort"
            className="hidden text-[9px] uppercase tracking-[0.12em] text-muted sm:block"
          >
            {t("sort")}
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => update("sort", event.target.value)}
            className="border border-line bg-transparent py-1.5 ps-2 pe-7 text-[10px] uppercase tracking-[0.08em] text-cream focus:border-accent focus:outline-none"
          >
            <option value="newest">{t("newest")}</option>
            <option value="price-asc">{t("priceAsc")}</option>
            <option value="price-desc">{t("priceDesc")}</option>
            <option value="name-asc">{t("nameAsc")}</option>
          </select>
        </div>
      </div>

      <div className="hidden border-b border-line py-6 lg:block">{filterContent("filter-desktop")}</div>

      <div
        className={cn(
          "fixed inset-0 z-[75] bg-ink/45 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          "fixed inset-y-0 start-0 z-[76] w-[86%] max-w-sm overflow-y-auto border-e border-line bg-ink p-5 shadow-2xl transition-transform duration-300 lg:hidden",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label={t("filter")}
      >
        <div className="mb-8 flex items-center justify-between">
          <p className="display text-lg text-cream">{t("filter")}</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-9 place-items-center border border-line text-cream/70 transition-colors hover:border-cream hover:text-cream"
            aria-label={t("closeFilters")}
          >
            <X className="size-4" />
          </button>
        </div>
        {filterContent("filter-mobile")}
      </div>
    </>
  );
}
