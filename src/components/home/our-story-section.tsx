import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

export async function OurStorySection() {
  const t = await getTranslations("home");

  return (
    <section className="relative flex min-h-[62svh] items-center overflow-hidden border-y border-hairline bg-slate-900">
      <div className="container-wide relative z-10 flex flex-col items-center gap-5 py-20 text-center">
        <p className="tagline text-[10px] text-gold">{t("storyEyebrow")}</p>
        <p className="display display-md max-w-4xl text-white">{t("storyLine1")}</p>
        <p className="display display-md max-w-4xl text-white/85">{t("storyLine2")}</p>
        <TwoToneBar />
        <Link href="/a-propos" className="glass-btn group mt-2">
          {brand.slogan}
          <span className="arrow" aria-hidden="true">
            <ArrowRight className="size-4 rtl:rotate-180" />
          </span>
        </Link>
      </div>
    </section>
  );
}
