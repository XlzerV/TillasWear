import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/hero";
import { ValueStrip } from "@/components/home/value-strip";
import { CollectionSection } from "@/components/home/collection-section";
import { OurStorySection } from "@/components/home/our-story-section";
import { KabylieSection } from "@/components/home/kabylie-section";
import { ColorStory } from "@/components/home/color-story";
import { NewsletterSection } from "@/components/home/newsletter-section";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: t("title"), description: t("description") };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <ValueStrip />
      <CollectionSection />
      <OurStorySection />
      <KabylieSection />
      <ColorStory />
      <NewsletterSection />
    </>
  );
}
