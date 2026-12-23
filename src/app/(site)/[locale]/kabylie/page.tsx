import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/config/brand";
import { SectionTitle } from "@/components/site/section-title";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { KabylieSection } from "@/components/home/kabylie-section";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return { title: `${t("kabylieEyebrow")} — ${brand.name}` };
}

export default async function KabyliePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <div className="pt-20">
      <section className="container-wide">
        <SectionTitle eyebrow={t("kabylieEyebrow")} title={t("kabylieTitle")} />
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[18px] border border-hairline bg-slate-900">
            <Image
              src={brand.assets.posterIdurar}
              alt={`${brand.origin} — ${brand.slogan}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-6">
            <p className="tagline text-[10px] text-gold">{brand.origin}</p>
            <h2 className="display display-md text-white">{brand.slogan}</h2>
            <TwoToneBar />
            <p className="text-sm leading-relaxed text-white/65">{t("storyLine1")}</p>
            <p className="text-sm leading-relaxed text-white/65">{t("storyLine2")}</p>
          </div>
        </div>
      </section>
      <KabylieSection />
    </div>
  );
}
