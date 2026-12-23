import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { SectionTitle } from "@/components/site/section-title";
import { Reveal } from "@/components/site/reveal";

export async function CollectionSection() {
  const t = await getTranslations("home");

  const tiles = [
    {
      href: "/produit/hoodie-black-green-yellow",
      image: brand.assets.hoodieBlackGreenYellow,
      alt: `${brand.heroWordmark} hoodie — Black-Green-Yellow`,
      label: "01 / BLACK-GREEN-YELLOW",
      title: brand.heroWordmark,
    },
    {
      href: "/produit/hoodie-black-gold",
      image: brand.assets.hoodieBlackGold,
      alt: `${brand.heroWordmark} hoodie — Black-Gold`,
      label: "02 / BLACK-GOLD",
      title: brand.slogan,
    },
  ];

  return (
    <section className="py-20 md:py-28">
      <div className="container-wide">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionTitle
              eyebrow={t("collectionEyebrow")}
              title={t("collectionTitle")}
            />
            <Link href="/boutique" className="glass-btn group self-start md:self-auto">
              {t("viewAll")}
              <span className="arrow" aria-hidden="true">
                <ArrowRight className="size-4 rtl:rotate-180" />
              </span>
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
          {tiles.map((tile, index) => (
            <Reveal key={tile.label} delay={index * 100}>
              <Link href={tile.href} className="group block overflow-hidden rounded-[18px] border border-hairline bg-slate-900">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={tile.image}
                    alt={tile.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="tagline text-[9px] text-gold">{tile.label}</p>
                      <p className="display mt-2 text-[clamp(1.8rem,4vw,3.2rem)] text-white">
                        {tile.title}
                      </p>
                    </div>
                    <ArrowRight className="size-5 text-white/80 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
