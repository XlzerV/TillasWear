import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCategories, getStoreProducts } from "@/lib/store";
import { STANDARD_CATEGORIES } from "@/lib/localize";
import { ProductCard } from "@/components/shop/product-card";
import { ShopFilters } from "@/components/shop/shop-filters";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Reveal } from "@/components/site/reveal";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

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
    <section className="container-wide pb-24 pt-14 lg:pb-32 lg:pt-20">
      <Reveal>
        <div className="grid gap-8 border-b border-hairline pb-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="tagline text-[10px] text-white/55">{t("eyebrow")}</p>
            <h1 className="display display-md mt-4 text-white">{t("title")}</h1>
            <TwoToneBar className="mt-6" />
          </div>
          <div className="md:col-span-5">
            <p className="max-w-sm text-sm leading-relaxed text-white/65 md:ms-auto md:text-end">
              {t("intro")}
            </p>
          </div>
        </div>
      </Reveal>

      <ShopFilters categories={categories} resultCount={products.length} />

      {products.length === 0 ? (
        <Reveal>
          <div className="surface mt-8 rounded-[18px] p-6 sm:p-10 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="relative flex aspect-square max-w-[300px] items-center justify-center rounded-[18px] border border-hairline bg-slate-800/60">
                  <TwoToneBar className="absolute top-1/2 -translate-y-1/2 scale-150" />
                  <span className="tagline absolute -bottom-3 start-5 bg-obsidian px-3 py-1 text-[8px] text-gold">
                    DJURDJURA 01
                  </span>
                </div>
              </div>
              <div className="lg:col-span-7">
                <p className="tagline text-[9px] text-gold">DJURDJURA 01</p>
                <p className="display mt-4 text-[clamp(1.7rem,3.8vw,3.2rem)] text-white">
                  {t("empty")}
                </p>
                <TwoToneBar className="mt-5" />
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65">
                  {t("emptyHint")}
                </p>
                <div className="mt-7 max-w-md">
                  <NewsletterForm light />
                </div>
                <Link href="/" className="glass-btn mt-5">
                  {locale === "ar" ? "العودة إلى الرئيسية" : "Retour à l'accueil"}
                  <span className="arrow" aria-hidden="true">
                    <ArrowRight className="size-4 rtl:rotate-180" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      ) : (
        <div
          className={`mt-8 grid gap-4 sm:gap-6 ${
            products.length <= 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          }`}
        >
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
