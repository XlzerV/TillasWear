import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCategories, getStoreProducts } from "@/lib/store";
import { STANDARD_CATEGORIES } from "@/lib/localize";
import { ProductCard } from "@/components/shop/product-card";
import { ShopFilters } from "@/components/shop/shop-filters";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Reveal } from "@/components/site/reveal";
import { SectionTitle } from "@/components/brand/section-title";
import { DiamondRow } from "@/components/brand/diamond-row";
import { GoldDivider } from "@/components/brand/gold-divider";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    size?: string;
    sort?: string;
    min?: string;
    max?: string;
  }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return {
    title: locale === "ar" ? "المتجر" : "Boutique",
    description:
      locale === "ar"
        ? "كل قطع تيليس وير. إصدارات محدودة، توصيل إلى كل الولايات، والدفع عند الاستلام."
        : "Toutes les pièces TillasWear. Éditions limitées, livraison dans toutes les wilayas et paiement à la livraison.",
    alternates: { canonical: `/${locale}/boutique` },
  };
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations("shop");

  const min = query.min ? Number(query.min) : undefined;
  const max = query.max ? Number(query.max) : undefined;
  const validSort = ["newest", "price-asc", "price-desc", "name-asc"].includes(
    query.sort ?? "",
  )
    ? query.sort
    : "newest";

  const [products, productCategories] = await Promise.all([
    getStoreProducts({
      category: query.category,
      size: query.size,
      minPrice: Number.isFinite(min) ? min : undefined,
      maxPrice: Number.isFinite(max) ? max : undefined,
      sort: validSort,
    }),
    getCategories(),
  ]);

  const categories = Array.from(
    new Set([...productCategories, ...STANDARD_CATEGORIES]),
  );

  return (
    <section className="container-wide pb-20 pt-12 sm:pt-16 lg:pb-28">
      <Reveal>
        <div className="grid gap-8 border-b border-line pb-9 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionTitle label={t("eyebrow")} title={t("title")} as="h1" />
          </div>
          <div className="md:col-span-5">
            <p className="max-w-sm text-sm leading-relaxed text-muted md:ms-auto md:text-end">
              {t("intro")}
            </p>
          </div>
        </div>
      </Reveal>

      <ShopFilters categories={categories} resultCount={products.length} />

      {products.length === 0 ? (
        <Reveal>
          <div className="mt-12 border border-line bg-surface">
            <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-14">
              <div className="lg:col-span-5">
                <div className="relative flex aspect-square max-w-[300px] items-center justify-center border border-line">
                  <DiamondRow count={5} size="md" className="absolute top-1/2 -translate-y-1/2" />
                  <span className="absolute -bottom-3 start-5 bg-ink px-2 brand-latin text-[8px] text-accent">
                    {locale === "ar" ? "المجموعة 01" : "Collection 01"}
                  </span>
                </div>
              </div>
              <div className="lg:col-span-7">
                <p className="brand-latin text-[8px] text-accent">DJURDJURA 01</p>
                <p className="display mt-4 text-[clamp(1.7rem,3.8vw,3.2rem)] text-cream">
                  {t("empty")}
                </p>
                <GoldDivider className="mt-5 max-w-xs" />
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
                  {t("emptyHint")}
                </p>
                <div className="mt-7 max-w-md">
                  <NewsletterForm light />
                </div>
                <Link href="/" className="btn btn-ghost mt-5">
                  {locale === "ar" ? "العودة إلى الرئيسية" : "Retour à l'accueil"}
                  <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.4} />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      ) : (
        <div className="mt-9 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index < 4 ? index * 70 : 0}>
              <ProductCard product={product} priority={index < 4} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
