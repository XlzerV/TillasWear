import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/brand.config";
import { Link } from "@/i18n/navigation";
import { getFeaturedCollection } from "@/lib/store";
import { collectionDescription, collectionTitle, productName } from "@/lib/localize";
import { formatPrice } from "@/lib/utils";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Reveal } from "@/components/site/reveal";
import { GoldDivider } from "@/components/brand/gold-divider";
import { DiamondRow } from "@/components/brand/diamond-row";
import { SunburstBackground } from "@/components/brand/sunburst-background";
import { SectionTitle } from "@/components/brand/section-title";
import heroMain from "@/public/brand/hero-main.jpg";
import posterIdurar from "@/public/brand/poster-idurar.jpg";
import posterTillas from "@/public/brand/poster-tillas.jpg";
import hoodieBack from "@/public/brand/hoodie-back.jpg";
import logoImage from "@/public/brand/logo.jpg";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: t("title"), description: t("description") };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hero");
  const tn = await getTranslations("newsletter");
  const tf = await getTranslations("featured");
  const ts = await getTranslations("story");
  const collection = await getFeaturedCollection();
  const currency = locale === "ar" ? "دج" : "DA";

  const featuredTitle = collection ? collectionTitle(collection, locale) : brand.collection;
  const featuredDescription = collection
    ? collectionDescription(collection, locale)
    : tf("emptyText");
  const product = collection?.featuredProduct ?? null;

  return (
    <>
      {/* HERO */}
      <section className="relative -mt-[68px] overflow-hidden border-b border-line pt-[68px] md:-mt-[76px] md:pt-[76px]">
        <SunburstBackground className="end-0 top-0 h-full w-[90%] opacity-70 lg:w-[62%]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#0A0A0A_0%,rgba(10,10,10,0.92)_38%,rgba(10,10,10,0.1)_100%)]" />

        <div className="container-wide relative grid items-center gap-10 py-10 lg:min-h-[calc(100svh-112px)] lg:grid-cols-12 lg:gap-16 lg:py-14">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              <p className="brand-latin text-[8px] text-accent">{t("label")}</p>
            </div>

            <h1 className="display mt-6 text-[clamp(2.85rem,7.6vw,7rem)] leading-[0.94] tracking-[0.12em] text-cream">
              {t("title")}
            </h1>

            <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.32em] text-muted">
              {t("subtitle")}
            </p>

            <GoldDivider className="mt-7 max-w-sm" />

            <p className="brand-latin mt-5 text-[8px] text-cream/50">{t("origin")}</p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/boutique" className="btn btn-solid group">
                {t("cta")}
                <ArrowRight
                  className="size-4 transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  strokeWidth={1.4}
                />
              </Link>
              <Link
                href="/a-propos"
                className="link-underline text-[9px] font-medium uppercase tracking-[0.22em] text-muted transition-colors hover:text-cream"
              >
                {ts("cta")}
              </Link>
            </div>

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-4">
              <span className="text-[8px] uppercase tracking-[0.22em] text-muted">
                {t("scroll")}
              </span>
              <span className="brand-latin text-[7px] text-cream/30">
                DZD — {brand.country}
              </span>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="pointer-events-none absolute -inset-3 border border-accent/20" aria-hidden="true" />
              <div className="image-zoom relative aspect-[3/4] overflow-hidden border border-line bg-surface sm:aspect-[4/5]">
                <Image
                  src={heroMain}
                  alt={`${brand.name} — ${brand.collection} — ${brand.origin}`}
                  fill
                  priority
                  placeholder="blur"
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <p className="brand-latin text-[7px] text-accent">{brand.collection}</p>
                    <p className="mt-1 brand-wordmark text-[11px] text-cream">
                      {brand.wordmark}
                    </p>
                  </div>
                  <span className="size-[6px] rotate-45 bg-highlight" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHIVE BANNER — previous hero visual, kept below the fold */}
      <section className="border-b border-line py-12 sm:py-16 lg:py-20">
        <div className="container-wide grid items-center gap-9 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[460px]">
              <div
                className="pointer-events-none absolute -inset-3 border border-accent/15"
                aria-hidden="true"
              />
              <div className="image-zoom relative aspect-[3/4] overflow-hidden border border-line bg-surface">
                <Image
                  src={posterIdurar}
                  alt={`${brand.name} — ${brand.collection} — ${brand.origin}`}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1024px) 92vw, 40vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <p className="brand-latin text-[7px] text-accent">
                      {brand.collection}
                    </p>
                    <p className="mt-1 brand-wordmark text-[11px] text-cream">
                      {brand.wordmark}
                    </p>
                  </div>
                  <span
                    className="size-[6px] rotate-45 bg-highlight"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              <p className="brand-latin text-[8px] text-accent">{t("label")}</p>
            </div>
            <h2 className="display mt-5 max-w-xl text-[clamp(1.8rem,4.6vw,4rem)] leading-[0.98] tracking-[0.12em] text-cream">
              {tf("title")}
            </h2>
            <GoldDivider className="mt-6 max-w-sm" />
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">
              {tf("description")}
            </p>
            <p className="brand-latin mt-5 text-[8px] text-cream/50">
              {t("origin")}
            </p>
            <Link href="/boutique" className="btn btn-outline mt-7">
              {tf("shop")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.4} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="border-b border-line py-16 sm:py-20 lg:py-28">
        <div className="container-wide">
          <Reveal>
            <div className="grid gap-8 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <SectionTitle label={tf("eyebrow")} title={featuredTitle} />
              </div>
              <div className="md:col-span-5">
                <p className="max-w-md text-sm leading-relaxed text-muted md:ms-auto">
                  {tf("description")}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-3 md:grid-cols-2">
            <Reveal delay={80}>
              <Link href="/boutique" className="group block">
                <div className="image-zoom relative aspect-[4/5] overflow-hidden border border-line bg-surface">
                  <Image
                    src={hoodieBack}
                    alt={`${brand.name} — Hoodie ${brand.wordmark}`}
                    fill
                    placeholder="blur"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute start-4 top-4 brand-latin text-[7px] text-cream/70">
                    01 / hoodie
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                    <p className="display text-lg text-cream">{brand.wordmark}</p>
                    <ArrowUpRight className="size-4 text-accent" strokeWidth={1.4} />
                  </div>
                </div>
              </Link>
            </Reveal>

            <Reveal delay={160}>
              <Link href="/a-propos" className="group block">
                <div className="image-zoom relative aspect-[4/5] overflow-hidden border border-line bg-surface">
                  <Image
                    src={posterTillas}
                    alt={`${brand.name} — ${brand.slogan}`}
                    fill
                    placeholder="blur"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute start-4 top-4 brand-latin text-[7px] text-cream/70">
                    {brand.origin}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                    <p className="brand-latin text-[10px] text-cream">{brand.slogan}</p>
                    <ArrowUpRight className="size-4 text-accent" strokeWidth={1.4} />
                  </div>
                </div>
              </Link>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="mt-8 grid gap-7 border-y border-line py-7 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="max-w-2xl text-sm leading-relaxed text-muted">
                  {collection ? featuredDescription : tf("emptyText")}
                </p>
                {!product && (
                  <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-accent">
                    {tf("emptyTitle")}
                  </p>
                )}
              </div>

              {product ? (
                <div className="lg:col-span-5">
                  <Link
                    href={`/produit/${product.slug}`}
                    className="group flex items-center gap-4 border border-line bg-surface p-3 transition-colors duration-500 hover:border-accent/60"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden border border-line bg-surface-2">
                      {product.imagesList[0] ? (
                        <Image
                          src={product.imagesList[0]}
                          alt={productName(product, locale)}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid h-full place-items-center brand-wordmark text-[9px] text-muted">
                          T
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="brand-latin text-[7px] text-accent">{brand.collection}</p>
                      <p className="mt-1 truncate text-[11px] font-medium uppercase tracking-[0.08em] text-cream">
                        {productName(product, locale)}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        {formatPrice(product.price, currency)}
                      </p>
                    </div>
                    <ArrowRight
                      className="me-1 size-4 shrink-0 text-accent transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      strokeWidth={1.4}
                    />
                  </Link>
                </div>
              ) : (
                <div className="lg:col-span-5">
                  <div className="max-w-md">
                    <NewsletterForm light />
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          <div className="mt-7 flex flex-wrap gap-2">
            {product && (
              <Link href={`/produit/${product.slug}`} className="btn btn-solid">
                {tf("productCta")}
                <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.4} />
              </Link>
            )}
            <Link href="/boutique" className="btn btn-outline">
              {tf("shopCta")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.4} />
            </Link>
          </div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="relative overflow-hidden border-b border-line py-20 sm:py-24 lg:py-32">
        <Image
          src={logoImage}
          alt=""
          fill
          sizes="100vw"
          className="pointer-events-none scale-125 object-contain opacity-[0.045]"
          aria-hidden="true"
        />
        <div className="container-wide relative">
          <Reveal>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <p className="eyebrow justify-center">{ts("eyebrow")}</p>
              <h2 className="display mt-5 text-[clamp(1.8rem,4.6vw,4rem)] text-cream">
                {ts("title")}
              </h2>
              <GoldDivider className="mt-6 max-w-sm" />
              <p className="mt-6 text-sm leading-relaxed text-muted">{ts("line1")}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{ts("line2")}</p>
              <DiamondRow count={7} className="mt-8" />
              <Link
                href="/a-propos"
                className="mt-8 inline-flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.24em] text-accent transition-colors hover:text-cream"
              >
                {ts("cta")}
                <ArrowUpRight className="size-3.5" strokeWidth={1.4} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="relative overflow-hidden py-20 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
        <div className="container-wide">
          <Reveal>
            <div className="grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <p className="eyebrow">{tn("eyebrow")}</p>
                <h2 className="display mt-5 text-[clamp(2.4rem,6vw,5.6rem)] text-cream">
                  {tn("title")}
                </h2>
                <GoldDivider className="mt-6 max-w-md" />
              </div>
              <div className="md:col-span-5">
                <p className="max-w-sm text-sm leading-relaxed text-muted">{tn("text")}</p>
                <div className="mt-6">
                  <NewsletterForm light />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
