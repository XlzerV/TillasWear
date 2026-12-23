import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TrackingForm } from "@/components/checkout/tracking-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return {
    title: t("tracking"),
    robots: { index: false, follow: false },
  };
}

export default async function TrackOrderPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");

  return (
    <section className="container-wide py-16 sm:py-24">
      <p className="eyebrow">TILLASWEAR</p>
      <h1 className="display mt-4 text-[clamp(2.5rem,7vw,6rem)] text-cream">
        {t("tracking")}
      </h1>
      <p className="mt-4 max-w-lg text-sm text-muted">
        {locale === "ar"
          ? "أدخل رقم الطلب ورقم الهاتف المستخدم عند الطلب للتحقق من حالته."
          : locale === "en"
            ? "Enter your order number and the phone number used at checkout to view its status."
            : "Saisissez votre numéro de commande et le téléphone utilisé lors de la commande."}
      </p>
      <div className="mt-9 max-w-md">
        <TrackingForm />
      </div>
    </section>
  );
}
