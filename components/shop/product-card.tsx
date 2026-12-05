import Image from "next/image";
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
  const currency = locale === "ar" ? "دج" : "DA";
  const image = product.imagesList[0];
  const secondImage = product.imagesList[1];
  const soldOut = product.stock <= 0;

  return (
    <article className="group">
      <Link
        href={`/produit/${product.slug}`}
        className="block focus-visible:outline-offset-4"
        aria-label={productName(product, locale)}
      >
        <div className="relative aspect-[3/4] overflow-hidden border border-line bg-surface">
          {image ? (
            <>
              <Image
                src={image}
                alt={productName(product, locale)}
                fill
                priority={priority}
                sizes="(max-width: 768px) 50vw, 25vw"
                className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.03] ${
                  secondImage ? "group-hover:opacity-0" : ""
                }`}
              />
              {secondImage && (
                <Image
                  src={secondImage}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-muted">
              <span className="grid size-14 place-items-center border border-line brand-wordmark text-lg text-cream">
                T
              </span>
              <span className="brand-latin text-[7px] text-muted">TillasWear</span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {soldOut && (
              <span className="border border-line bg-ink/90 px-2 py-1 text-[7px] font-semibold uppercase tracking-[0.18em] text-cream backdrop-blur-sm">
                {t("outOfStock")}
              </span>
            )}
            {!soldOut && product.stock > 0 && product.stock <= 3 && (
              <span className="bg-accent px-2 py-1 text-[7px] font-semibold uppercase tracking-[0.18em] text-ink">
                {t("lowStock")}
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 translate-y-2 border-t border-accent/40 bg-ink/95 px-3 py-2.5 text-center text-[8px] font-medium uppercase tracking-[0.22em] text-accent opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            {locale === "ar" ? "عرض القطعة" : "Voir la pièce"}
          </div>
        </div>

        <div className="pt-4">
          <p className="text-[8px] font-medium uppercase tracking-[0.2em] text-muted">
            {categoryLabel(product.category, locale)}
          </p>
          <h3 className="mt-1.5 text-[12px] font-medium uppercase leading-snug tracking-[0.06em] text-cream transition-colors duration-300 group-hover:text-accent">
            {productName(product, locale)}
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[12px] text-cream/85">
              {formatPrice(product.price, currency)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[10px] text-muted line-through">
                {formatPrice(product.compareAtPrice, currency)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
