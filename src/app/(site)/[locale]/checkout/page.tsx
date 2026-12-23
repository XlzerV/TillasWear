import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { wilayas } from "@/lib/algeria";
import { getDeliveryFees } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/checkout/checkout-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout" });
  return {
    title: t("title"),
    robots: { index: false, follow: false },
    alternates: { canonical: `/${locale}/checkout` },
  };
}

export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const settings = await getSettings();
  const fees = await getDeliveryFees(settings);

  return (
    <CheckoutForm
      wilayas={wilayas}
      deliveryFees={fees}
      freeShippingThreshold={settings.freeShippingThreshold}
      dtfFee={settings.dtfFee}
    />
  );
}
