import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/config/brand";
import { getSettings } from "@/lib/settings";
import { whatsappUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/site/social-icons";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: { canonical: `/${locale}/a-propos` },
    openGraph: {
      title: `${t("title")} — ${brand.name}`,
      description: t("intro"),
      images: [{ url: brand.assets.og, width: 1200, height: 630, alt: brand.name }],
    },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const settings = await getSettings();

  const values = [
    { number: "01", title: t("value1Title"), text: t("value1Text") },
    { number: "02", title: t("value2Title"), text: t("value2Text") },
    { number: "03", title: t("value3Title"), text: t("value3Text") },
  ];

  return (
    <div className="pb-20 lg:pb-28">
      <section className="container-wide pt-10 sm:pt-14">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
          <p className="eyebrow">{t("eyebrow")}</p>
          <p className="brand-latin text-[7px] text-muted">
            {t("since")} — {brand.country}
          </p>
        </div>
        <h1 className="hero-title display mt-7 text-cream">
          {t("title")}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-7 max-w-4xl text-[clamp(1.1rem,2.3vw,1.9rem)] font-light uppercase leading-[1.25] tracking-[0.04em] text-cream/85">
          {t("intro")}
        </p>
        <TwoToneBar className="mt-7 max-w-md" />
      </section>

      <section className="container-wide mt-12 grid gap-3 md:grid-cols-12 md:items-stretch">
        <div className="image-zoom relative aspect-[4/5] overflow-hidden border border-line bg-surface md:col-span-7 md:aspect-auto md:min-h-[620px]">
          <Image
            src={brand.assets.heroBg}
            alt={`${brand.name} — ${brand.drop}`}
            fill
            sizes="(max-width: 768px) 100vw, 58vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          <span className="absolute bottom-4 start-4 border border-line bg-ink/85 px-3 py-1.5 brand-latin text-[7px] text-cream/80 backdrop-blur-sm">
            {brand.wordmark} — {brand.origin}
          </span>
        </div>

        <div className="flex flex-col justify-between border border-line bg-surface p-6 sm:p-10 md:col-span-5">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 className="display mt-5 text-[clamp(1.8rem,3.4vw,3rem)] text-cream">
              {t("storyTitle")}
            </h2>
            <TwoToneBar className="mt-5 max-w-[12rem]" />
            <p className="mt-6 text-[13px] leading-relaxed text-cream/65">
              {t("storyP1")}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-cream/65">
              {t("storyP2")}
            </p>
          </div>
          <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
            <span className="brand-latin text-[7px] text-muted">
              {brand.name} — {t("since")}
            </span>
            <span className="size-[5px] rotate-45 bg-gold" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="container-wide mt-16 lg:mt-24">
        <div className="border-b border-line pb-5">
          <p className="eyebrow">{t("valuesTitle")}</p>
        </div>
        <div className="grid md:grid-cols-3">
          {values.map((value) => (
            <div
              key={value.number}
              className="border-b border-line py-8 md:border-e md:px-7 md:last:border-e-0 md:first:ps-0"
            >
              <p className="text-[9px] font-medium tracking-[0.22em] text-accent">
                {value.number}
              </p>
              <h3 className="display mt-3 text-2xl text-cream">{value.title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="container-wide mt-16 scroll-mt-24 lg:mt-24">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="image-zoom relative aspect-[5/4] overflow-hidden border border-line bg-surface lg:col-span-5">
            <Image
              src={brand.assets.hoodieBlackGreenYellow}
              alt={`${brand.name} — ${brand.collection}`}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
            <span className="absolute bottom-4 start-4 border border-line bg-ink/85 px-3 py-1.5 brand-latin text-[7px] text-cream/80 backdrop-blur-sm">
              {brand.collection}
            </span>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-10 lg:col-span-7">
            <p className="eyebrow">{t("contactTitle")}</p>
            <h2 className="display mt-4 text-[clamp(2rem,5vw,4.5rem)] text-cream">
              {t("contactTitle")}
            </h2>
            <TwoToneBar className="mt-5 max-w-xs" />
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              {t("contactText")}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-start gap-3 border border-line p-4 transition-colors duration-300 hover:border-accent/60"
              >
                <Mail className="mt-0.5 size-4 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    {locale === "ar" ? "البريد الإلكتروني" : "Email"}
                  </p>
                  <p className="mt-1 text-[12px] text-cream/85">{settings.contactEmail}</p>
                </div>
              </a>

              <a
                href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
                className="flex items-start gap-3 border border-line p-4 transition-colors duration-300 hover:border-accent/60"
              >
                <Phone className="mt-0.5 size-4 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    {locale === "ar" ? "الهاتف" : "Téléphone"}
                  </p>
                  <p className="mt-1 text-[12px] text-cream/85" dir="ltr">
                    {settings.contactPhone}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3 border border-line p-4">
                <MapPin className="mt-0.5 size-4 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    {locale === "ar" ? "الورشة" : "Atelier"}
                  </p>
                  <p className="mt-1 text-[12px] text-cream/85">{t("location")}</p>
                </div>
              </div>

              <a
                href={whatsappUrl(
                  settings.whatsappNumber,
                  locale === "ar"
                    ? "مرحبًا TillasWear، لدي سؤال."
                    : "Bonjour TillasWear, j'ai une question.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 border border-line p-4 transition-colors duration-300 hover:border-[#1f8f57]/70"
              >
                <WhatsAppIcon className="mt-0.5 size-4 text-[#7fbf94]" />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted">
                    WhatsApp
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-cream/85">
                    {locale === "ar" ? "راسلنا" : "Discuter"}
                    <ArrowUpRight className="size-3" />
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-wide mt-16 lg:mt-24">
        <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-3 lg:gap-12">
          <article id="privacy" className="scroll-mt-24">
            <h2 className="display text-xl text-cream">{t("privacyTitle")}</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              {t("privacyText")}
            </p>
          </article>
          <article id="terms" className="scroll-mt-24">
            <h2 className="display text-xl text-cream">{t("termsTitle")}</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              {t("termsText")}
            </p>
          </article>
          <article id="returns" className="scroll-mt-24">
            <h2 className="display text-xl text-cream">
              {locale === "ar" ? "الاستبدال والإرجاع" : locale === "en" ? "Returns & exchanges" : "Retours & échanges"}
            </h2>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              {locale === "ar"
                ? "يمكن طلب الاستبدال أو الإرجاع خلال 7 أيام من الاستلام، بشرط أن تكون القطعة غير مستعملة وبحالتها الأصلية. تواصل معنا عبر واتساب أو البريد الإلكتروني."
                : locale === "en"
                  ? "Exchanges or returns are accepted within 7 days of delivery, provided the item is unworn and in its original condition. Contact us via WhatsApp or email."
                  : "Les échanges ou retours sont acceptés sous 7 jours après réception, à condition que la pièce soit non portée et dans son état d'origine. Contactez-nous via WhatsApp ou email."}
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
