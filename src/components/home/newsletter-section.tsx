import { getTranslations } from "next-intl/server";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { SectionTitle } from "@/components/site/section-title";
import { Reveal } from "@/components/site/reveal";

export async function NewsletterSection() {
  const t = await getTranslations("home");

  return (
    <section className="py-20 md:py-28">
      <div className="container-wide">
        <Reveal>
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionTitle
                eyebrow={t("newsletterEyebrow")}
                title={t("newsletterTitle")}
              />
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-white/65">{t("newsletterText")}</p>
              <div className="mt-6 max-w-md">
                <NewsletterForm light />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
