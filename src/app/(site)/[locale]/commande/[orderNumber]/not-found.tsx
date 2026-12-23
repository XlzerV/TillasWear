import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function OrderNotFound() {
  const t = await getTranslations("order");
  return (
    <section className="container-wide flex min-h-[65vh] flex-col justify-center py-16">
      <p className="eyebrow text-muted">TillasWear</p>
      <h1 className="display mt-4 text-[clamp(2.5rem,6vw,5.5rem)]">{t("notFound")}</h1>
      <p className="mt-4 max-w-md text-sm text-muted">{t("notFoundText")}</p>
      <Link href="/boutique" className="btn btn-solid mt-7 w-fit">
        {t("continue")}
        <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
      </Link>
    </section>
  );
}
