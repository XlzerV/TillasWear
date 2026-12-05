import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { brand } from "@/brand.config";
import { Link } from "@/i18n/navigation";
import type { StoreSettings } from "@/lib/settings";
import { Logo } from "@/components/brand/logo";
import { GoldDivider } from "@/components/brand/gold-divider";
import { DiamondRow } from "@/components/brand/diamond-row";
import { Marquee } from "./marquee";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  XIcon,
} from "./social-icons";

export async function Footer({ settings }: { settings: StoreSettings }) {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const year = new Date().getFullYear();
  const socials = [
    { href: settings.socialFacebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.socialInstagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.socialTwitter, label: "X", Icon: XIcon },
    { href: settings.socialTiktok, label: "TikTok", Icon: TikTokIcon },
  ].filter((social) => social.href);

  return (
    <footer className="border-t border-line bg-ink text-cream">
      <div className="container-wide py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-7 max-w-sm text-sm leading-relaxed text-muted">
              {t("tagline")}
            </p>
            <p className="brand-latin mt-6 text-[8px] text-accent">{brand.origin}</p>
            <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-muted">
              {t("madeIn")}
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[9px] font-medium uppercase tracking-[0.24em] text-cream/50">
              {t("navigation")}
            </h3>
            <ul className="mt-5 space-y-3 text-[10px] uppercase tracking-[0.18em] text-cream/75">
              <li>
                <Link href="/" className="transition-colors hover:text-accent">
                  {tn("home")}
                </Link>
              </li>
              <li>
                <Link href="/boutique" className="transition-colors hover:text-accent">
                  {tn("shop")}
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="transition-colors hover:text-accent">
                  {tn("about")}
                </Link>
              </li>
              <li>
                <Link href="/panier" className="transition-colors hover:text-accent">
                  {tn("cart")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[9px] font-medium uppercase tracking-[0.24em] text-cream/50">
              {t("contact")}
            </h3>
            <ul className="mt-5 space-y-3 text-[11px] text-cream/65">
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="transition-colors hover:text-accent"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="text-cream/60">{settings.contactPhone}</li>
              <li className="text-cream/60">{t("location")}</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[9px] font-medium uppercase tracking-[0.24em] text-cream/50">
              {t("follow")}
            </h3>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-10 place-items-center border border-line text-cream/60 transition-all duration-300 hover:border-accent hover:bg-accent hover:text-ink"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
            <a
              href="/admin"
              className="mt-8 inline-flex items-center gap-1 text-[8px] uppercase tracking-[0.2em] text-cream/60 transition-colors hover:text-cream"
            >
              {t("admin")} <ArrowUpRight className="size-3" />
            </a>
          </div>
        </div>

        <div className="mt-12">
          <GoldDivider />
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[8px] uppercase tracking-[0.2em] text-cream/60">
              © {year} {brand.name}. {t("rights")}
            </p>
            <DiamondRow count={5} size="xs" className="justify-start sm:justify-center" />
            <p className="text-[8px] uppercase tracking-[0.2em] text-cream/60">
              {t("country")}
            </p>
          </div>
        </div>
      </div>

      <div className="border-y border-line py-7">
        <Marquee
          text={t("marquee")}
          accent
          className="brand-latin text-[clamp(2.2rem,7vw,6rem)] leading-none text-cream/90"
        />
      </div>

      <div className="container-wide flex flex-col gap-2 py-5 text-[8px] uppercase tracking-[0.2em] text-cream/60 sm:flex-row sm:items-center sm:justify-end">
        <p>{t("madeInShort")}</p>
      </div>
    </footer>
  );
}
