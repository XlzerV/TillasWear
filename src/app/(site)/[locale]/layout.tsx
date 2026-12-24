import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "@/app/globals.css";
import { brand } from "@/config/brand";
import { routing } from "@/i18n/routing";
import { getSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/site";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { IntroSplash } from "@/components/site/intro-splash";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { getCspNonce } from "@/lib/nonce";
import { CspNonceProvider } from "@/components/ui/csp-nonce";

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
      template: `%s — ${brand.name}`,
    },
    description: settings.metaDescription || t("description"),
    applicationName: brand.name,
    authors: [{ name: brand.name }],
    creator: brand.name,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fr: "/fr",
        en: "/en",
        ar: "/ar",
        "x-default": "/fr",
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_DZ" : locale === "en" ? "en_DZ" : "fr_DZ",
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => (l === "ar" ? "ar_DZ" : l === "en" ? "en_DZ" : "fr_DZ")),
      url: `/${locale}`,
      siteName: brand.name,
      title: settings.metaTitle || t("title"),
      description: settings.metaDescription || t("description"),
      images: [
        {
          url: brand.assets.heroBg,
          width: 1280,
          height: 720,
          alt: `${brand.name} — ${brand.slogan}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.metaTitle || t("title"),
      description: settings.metaDescription || t("description"),
      images: [brand.assets.heroBg],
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
  const tNav = await getTranslations("nav");
  const dir = locale === "ar" ? "rtl" : "ltr";
  const nonce = await getCspNonce();

  return (
    <html lang={locale} dir={dir}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-obsidian"
        >
          {tNav("home")}
        </a>
        <CspNonceProvider nonce={nonce}>
          <NextIntlClientProvider messages={messages}>
            <CartProvider>
              <IntroSplash />
              <Header />
              <main id="main-content">{children}</main>
              <Footer settings={settings} />
              <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
            </CartProvider>
          </NextIntlClientProvider>
        </CspNonceProvider>
      </body>
    </html>
  );
}
