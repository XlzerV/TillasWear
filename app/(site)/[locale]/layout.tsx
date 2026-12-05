import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-arabic/600.css";
import "@fontsource/noto-sans-arabic/700.css";
import "@fontsource/noto-sans-arabic/800.css";
import "@fontsource/noto-sans-tifinagh/400.css";
import "@/app/globals.css";
import { brand } from "@/brand.config";
import { routing } from "@/i18n/routing";
import { getSettings } from "@/lib/settings";
import { AnnouncementBar } from "@/components/site/announcement-bar";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { getAnnouncement } from "@/lib/settings";
import { getSiteUrl } from "@/lib/site";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: brand.colors.background,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  const settings = await getSettings();
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.metaTitle || t("title"),
      template: "%s — TillasWear",
    },
    description: settings.metaDescription || t("description"),
    applicationName: brand.name,
    keywords: [
      "TillasWear",
      "streetwear algérien",
      "streetwear Algérie",
      "vêtements Algérie",
      "mode algérienne",
      "Amazigh",
      "t-shirt Algérie",
      "hoodie Algérie",
      "paiement à la livraison",
    ],
    authors: [{ name: brand.name }],
    creator: brand.name,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fr: "/fr",
        ar: "/ar",
        "x-default": "/fr",
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_DZ" : "fr_DZ",
      alternateLocale: locale === "ar" ? "fr_DZ" : "ar_DZ",
      url: `/${locale}`,
      siteName: brand.name,
      title: settings.metaTitle || t("title"),
      description: settings.metaDescription || t("description"),
      images: [
        {
          url: brand.assets.og,
          width: 1200,
          height: 630,
          alt: `${brand.name} — ${brand.slogan}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.metaTitle || t("title"),
      description: settings.metaDescription || t("description"),
      images: [brand.assets.og],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    icons: {
      icon: [
        { url: brand.assets.favicon, sizes: "32x32", type: "image/png" },
        { url: brand.assets.icon192, sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: brand.assets.appleIcon, sizes: "180x180", type: "image/png" }],
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const settings = await getSettings();
  const announcement = getAnnouncement(settings, locale);
  const tNav = await getTranslations("nav");
  const tAnnouncement = await getTranslations("announcement");
  const dir = locale === "ar" ? "rtl" : "ltr";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: brand.name,
    url: getSiteUrl(),
    image: `${getSiteUrl()}${brand.assets.og}`,
    logo: `${getSiteUrl()}${brand.assets.logo}`,
    description: settings.metaDescription,
    currenciesAccepted: "DZD",
    paymentAccepted: "Cash on Delivery",
    address: {
      "@type": "PostalAddress",
      addressCountry: "DZ",
      addressLocality: "Alger",
    },
    sameAs: [
      settings.socialFacebook,
      settings.socialInstagram,
      settings.socialTwitter,
      settings.socialTiktok,
    ].filter(Boolean),
  };

  return (
    <html lang={locale} dir={dir}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
        >
          {tNav("home")}
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NextIntlClientProvider messages={messages}>
          <CartProvider>
            {settings.announcementEnabled && (
              <AnnouncementBar
                text={announcement}
                closeLabel={tNav("close")}
                label={tAnnouncement("label")}
              />
            )}
            <Header />
            <main id="main-content">{children}</main>
            <Footer settings={settings} />
            <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
