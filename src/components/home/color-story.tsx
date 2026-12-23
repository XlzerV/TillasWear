import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { palette } from "@/config/brand";
import { SectionTitle } from "@/components/site/section-title";
import { Reveal } from "@/components/site/reveal";

const colors = [
  { name: "OBSIDIAN", hex: palette.obsidian, query: "obsidian" },
  { name: "FOREST GREEN", hex: palette.forest, query: "forest" },
  { name: "KABYLE GOLD", hex: palette.gold, query: "gold" },
] as const;

export async function ColorStory() {
  const t = await getTranslations("home");

  return (
    <section className="border-y border-hairline bg-slate-900 py-20 md:py-28">
      <div className="container-wide">
        <Reveal>
          <SectionTitle
            eyebrow={t("colorEyebrow")}
            title={t("colorTitle")}
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid max-w-3xl mx-auto gap-4 sm:grid-cols-3">
          {colors.map((color, index) => (
            <Reveal key={color.name} delay={index * 90}>
              <Link
                href={{ pathname: "/boutique", query: { color: color.query } }}
                className="lift flex flex-col items-center gap-4 rounded-[18px] border border-hairline bg-obsidian p-7 text-center"
              >
                <span
                  className="size-14 rounded-full border border-white/25"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                <span className="tagline text-[10px] text-white">{color.name}</span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-white/45">
                  {color.hex}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
