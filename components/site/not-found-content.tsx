import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/**
 * Shared branded 404 UI. Rendered directly by missing-route pages instead of
 * throwing notFound(), which can leave the global loading boundary hanging.
 */
export async function NotFoundContent() {
  const t = await getTranslations("notFound");

  return (
    <section className="container-wide flex min-h-[72vh] flex-col justify-center py-20">
      <p className="eyebrow text-accent">{t("eyebrow")}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="display text-[clamp(7rem,24vw,20rem)] leading-[0.75] text-cream/10">
            {t("code")}
          </p>
          <h1 className="display mt-4 text-[clamp(2.5rem,6vw,5.5rem)] text-cream">
            {t("title")}
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-md text-sm leading-relaxed text-muted">{t("text")}</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/" className="btn btn-solid">
              <ArrowLeft className="size-4 rtl:rotate-180" strokeWidth={1.5} />
              {t("back")}
            </Link>
            <Link href="/boutique" className="btn btn-outline">
              {t("shop")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
