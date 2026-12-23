import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SectionTitle } from "@/components/site/section-title";
import { Reveal } from "@/components/site/reveal";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

function AzerzaiSymbol() {
  return (
    <svg viewBox="0 0 48 48" className="size-10 text-gold" fill="none" aria-hidden="true">
      <path d="M24 4 44 24 24 44 4 24 24 4Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 13 35 24 24 35 13 24 24 13Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2.5" fill="currentColor" />
    </svg>
  );
}

function TifinaghSymbol() {
  return (
    <span className="display text-[38px] leading-none text-gold" aria-hidden="true">
      ⵣ
    </span>
  );
}

function MountainSymbol() {
  return (
    <svg viewBox="0 0 48 48" className="size-10 text-gold" fill="none" aria-hidden="true">
      <path d="M3 38 17 16l9 13 6-8 13 17H3Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 38 17 30l5 8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const symbols = [
  { titleKey: "symbol1Title", textKey: "symbol1Text", Icon: AzerzaiSymbol },
  { titleKey: "symbol2Title", textKey: "symbol2Text", Icon: TifinaghSymbol },
  { titleKey: "symbol3Title", textKey: "symbol3Text", Icon: MountainSymbol },
] as const;

export async function KabylieSection() {
  const t = await getTranslations("culture");
  const th = await getTranslations("home");

  return (
    <section className="border-t border-hairline py-20 md:py-28">
      <div className="container-wide">
        <Reveal>
          <SectionTitle
            eyebrow={th("kabylieEyebrow")}
            title={th("kabylieTitle")}
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {symbols.map(({ titleKey, textKey, Icon }, index) => (
            <Reveal key={titleKey} delay={index * 90}>
              <article className="lift flex h-full flex-col gap-5 rounded-[18px] border border-hairline bg-slate-900 p-7">
                <Icon />
                <h3 className="display text-[22px] text-white">{t(titleKey)}</h3>
                <p className="text-sm leading-relaxed text-white/65">{t(textKey)}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
          <TwoToneBar />
          <Link
            href="/kabylie"
            className="nav-label text-white/70 underline-offset-8 transition-colors hover:text-gold"
          >
            {th("kabylieEyebrow")}
          </Link>
        </div>
      </div>
    </section>
  );
}
