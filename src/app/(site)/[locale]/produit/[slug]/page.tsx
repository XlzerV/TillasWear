import type { Metadata } from "next";
import { ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/brand.config";
import { Link } from "@/i18n/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { categoryLabel, productDescription, productName } from "@/lib/localize";
import { formatPrice } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site";
import { ProductGallery } from "@/components/product/product-gallery";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductAccordions, type AccordionItem } from "@/components/product/product-accordions";
import { ProductCard } from "@/components/shop/product-card";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { NotFoundContent } from "@/components/site/not-found-content";
import { getCspNonce } from "@/lib/nonce";
import { productDtfFee } from "@/lib/store";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return {
      title: locale === "ar" ? "المنتج غير موجود" : "Produit introuvable",
      robots: { index: false, follow: false },
    };
  }

  const name = productName(product, locale);
  const description = productDescription(product, locale).slice(0, 160);

  return {
    title: name,
    description,
    alternates: { canonical: `/${locale}/produit/${product.slug}` },
    openGraph: {
      title: `${name} — ${brand.name}`,
      description,
      url: `/${locale}/produit/${product.slug}`,
      images: product.imagesList.length
        ? [{ url: product.imagesList[0], width: 1200, height: 1500, alt: name }]
        : [{ url: brand.assets.og, width: 1200, height: 630, alt: brand.name }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) return <NotFoundContent />;

  const t = await getTranslations("product");
  const tn = await getTranslations("nav");
  const settings = await getSettings();
  const related = await getRelatedProducts(product);
  const name = productName(product, locale);
  const description = productDescription(product, locale);
  const currency = "DA";
  const siteUrl = getSiteUrl();
  const dtfFee = productDtfFee(product, settings);
  const barFirst = product.slug === "hoodie-black-gold" ? "obsidian" : "forest";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: product.imagesList.map((image) =>
      image.startsWith("http") ? image : `${siteUrl}${image}`,
    ),
    sku: product.id,
    category: product.category,
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "DZD",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteUrl}/${locale}/produit/${product.slug}`,
      seller: { "@type": "Organization", name: brand.name },
    },
  };

  const accordions: AccordionItem[] = [
    {
      id: "description",
      title: t("description"),
      content: <p className="whitespace-pre-line">{description || "—"}</p>,
    },
    {
      id: "details",
      title: t("features"),
      content: (
        <dl className="space-y-2.5">
          <div className="flex items-start justify-between gap-6 border-b border-hairline pb-2.5">
            <dt>{t("sizes")}</dt>
            <dd className="text-end text-white/75">
              {product.sizesList.length ? product.sizesList.join(" · ") : "—"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-6 border-b border-hairline pb-2.5">
            <dt>{t("colors")}</dt>
            <dd className="text-end text-white/75">
              {product.colorsList.length ? product.colorsList.join(" · ") : "—"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-6">
            <dt>{t("quantity")}</dt>
            <dd className="text-end text-white/75">
              {product.stock > 0
                ? t("stock", { count: product.stock })
                : t("outOfStock")}
            </dd>
          </div>
        </dl>
      ),
    },
    { id: "delivery", title: t("delivery"), content: <p>{t("deliveryText")}</p> },
    { id: "returns", title: t("returns"), content: <p>{t("returnText")}</p> },
  ];

  return (
    <div className="container-wide pb-28 pt-7 sm:pt-10 lg:pb-28">
      {/* Browsers hide the nonce attribute once the script runs, so hydration
          intentionally sees nonce="" on the client. */}
      <script
        type="application/ld+json"
        nonce={await getCspNonce()}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav
        aria-label={tn("breadcrumb")}
        className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] text-white/55"
      >
        <Link href="/" className="transition-colors hover:text-white">
          {tn("home")}
        </Link>
        <ChevronRight className="size-2.5 rtl:rotate-180" />
        <Link href="/boutique" className="transition-colors hover:text-white">
          {tn("shop")}
        </Link>
        <ChevronRight className="size-2.5 rtl:rotate-180" />
        <span className="truncate text-gold">{name}</span>
      </nav>

      <div className="mt-6 grid gap-9 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery images={product.imagesList} name={name} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <TwoToneBar className="scale-75 origin-left" first={barFirst} />
              <p className="tagline text-[8px] text-gold">{t("label")}</p>
            </div>

            <p className="mt-5 tagline text-[9px] text-white/55">
              {brand.collection} · {categoryLabel(product.category, locale)}
            </p>
            <h1 className="display mt-2 text-[clamp(2rem,4vw,3.6rem)] leading-[0.92] text-white">
              {name}
            </h1>

            <TwoToneBar className="mt-5" first={barFirst} />

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <p className="font-display text-[28px] font-bold tracking-[0.04em] text-white">
                {formatPrice(product.price, currency)}
              </p>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <p className="text-sm text-white/45 line-through">
                  {formatPrice(product.compareAtPrice, currency)}
                </p>
              )}
            </div>
            {product.dtfEnabled && (
              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-gold">
                {dtfFee > 0
                  ? t("dtfSupplement", { price: formatPrice(dtfFee, currency) })
                  : `${t("dtfFree")} — ${formatPrice(product.price, currency)}`}
              </p>
            )}

            <p
              className={`mt-1.5 text-[9px] uppercase tracking-[0.16em] ${
                product.stock > 0 ? "text-success" : "text-danger"
              }`}
            >
              {product.stock > 0
                ? t("stock", { count: product.stock })
                : t("outOfStock")}
            </p>

            <AddToCart product={product} dtfEnabled={product.dtfEnabled} dtfFee={dtfFee} />

            <ProductAccordions items={accordions} />

            <div className="mt-5 grid grid-cols-2 gap-3">
              <p className="flex items-start gap-2 text-[10px] leading-relaxed text-white/60">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                {t("secure")}
              </p>
              <p className="flex items-start gap-2 text-[10px] leading-relaxed text-white/60">
                <Truck className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                {t("freeDelivery")}
              </p>
              <p className="flex items-start gap-2 text-[10px] leading-relaxed text-white/60">
                <RotateCcw className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                {t("returns")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-hairline pt-10 lg:mt-28">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="tagline text-[9px] text-gold">{brand.collection}</p>
              <h2 className="display mt-3 text-[clamp(1.8rem,4.5vw,4rem)] text-white">
                {t("related")}
              </h2>
              <TwoToneBar className="mt-4" />
            </div>
            <Link
              href="/boutique"
              className="glass-btn hidden sm:inline-flex"
            >
              {t("backToShop")}
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
