import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { categoryLabel, productName } from "@/lib/localize";
import type { StoreProduct } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
}: {
  product: StoreProduct;
  priority?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("product");
  const currency = "DA";
  const image = product.imagesList[0];
  const secondImage = product.imagesList[1];
  const soldOut = product.stock <= 0;

  return (
    <article className="group card-light lift overflow-hidden">
      <Link
        href={`/produit/${product.slug}`}
        className="block focus-visible:outline-offset-[-3px]"
        aria-label={productName(product, locale)}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
          {image ? (
            <>
              <Image
                src={image}
                alt={productName(product, locale)}
                fill
                priority={priority}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
                  secondImage ? "group-hover:opacity-0" : ""
                }`}
              />
              {secondImage && (
                <Image
                  src={secondImage}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-obsidian/50">
              <span className="grid size-14 place-items-center border border-obsidian/20 font-display text-lg font-black text-obsidian">
                T
              </span>
              <span className="tagline text-[8px]">TillasWear</span>
            </div>
          )}

          <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
            <span className="tagline bg-obsidian px-2 py-1 text-[8px] text-white">
              DJURDJURA 01
            </span>
            {soldOut && (
              <span className="bg-danger px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-white">
                {t("outOfStock")}
              </span>
            )}
            {!soldOut && product.stock > 0 && product.stock <= 3 && (
              <span className="bg-forest px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-white">
                {t("lowStock")}
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-2 bg-obsidian px-4 py-3.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white transition-transform duration-500 ease-out group-hover:translate-y-0">
            <span>{locale === "ar" ? "عرض القطعة" : "Voir la pièce"}</span>
            <span className="flex size-6 items-center justify-center rounded-full border border-white/30 text-gold">
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" strokeWidth={1.5} />
            </span>
          </div>
        </div>

        <div className="px-4 pb-5 pt-4 sm:px-5">
          <p className="tagline text-[8px] text-forest">
            {categoryLabel(product.category, locale)}
          </p>
          <h3 className="display mt-2 text-[clamp(0.95rem,1.8vw,1.35rem)] text-obsidian transition-colors duration-300 group-hover:text-forest">
            {productName(product, locale)}
          </h3>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-obsidian/10 pt-3">
            <div className="flex items-center gap-2">
              <span className="font-display text-[13px] font-semibold tracking-[0.04em] text-obsidian">
                {formatPrice(product.price, currency)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-[11px] text-obsidian/45 line-through">
                  {formatPrice(product.compareAtPrice, currency)}
                </span>
              )}
            </div>
            <span className="inline-flex h-1 w-10 overflow-hidden rounded-full" aria-hidden="true">
              <span className="w-1/2 bg-forest" />
              <span className="w-1/2 bg-gold" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
