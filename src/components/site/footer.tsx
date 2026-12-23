import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { brand } from "@/config/brand";
import { Link } from "@/i18n/navigation";
import type { StoreSettings } from "@/lib/settings";
import { whatsappUrl } from "@/lib/utils";
import { LogoMark } from "@/components/ui/logo-mark";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { LanguageSwitcher } from "./language-switcher";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "./social-icons";

export async function Footer({ settings }: { settings?: StoreSettings }) {
  const t = await getTranslations("footer");
  const th = await getTranslations("header");
  const tl = await getTranslations("legal");
  const year = new Date().getFullYear();

  const socials = [
    { href: settings?.socialInstagram || brand.socials.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings?.socialTiktok || brand.socials.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: settings?.socialFacebook || brand.socials.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings?.socialTwitter || brand.socials.x, label: "X", Icon: XIcon },
  ];

  const navLinks = [
    { href: "/boutique", label: th("collection") },
    { href: "/a-propos", label: th("ourStory") },
    { href: "/boutique", label: th("products") },
    { href: "/kabylie", label: th("kabylie") },
  ];

  const legalLinks = [
    { href: "/a-propos#privacy", label: tl("privacy") },
    { href: "/a-propos#terms", label: tl("terms") },
    { href: "/a-propos#returns", label: tl("returns") },
    { href: "/a-propos#contact", label: tl("contact") },
    { href: "/commande", label: tl("tracking") },
  ];

  return (
    <footer className="border-t border-hairline bg-obsidian text-white">
      <div className="container-wide py-14 md:py-20">
        <div className="flex flex-col items-start gap-6">
          <Link href="/" className="flex items-center gap-3" aria-label={brand.name}>
            <LogoMark size={30} />
            <span className="display text-[22px] tracking-[0.02em]">
              {brand.headerWordmark}
            </span>
          </Link>
          <TwoToneBar />
          <p className="tagline max-w-xl text-[10px] leading-relaxed text-white/65">
            {brand.slogan} · {brand.origin}
          </p>
        </div>

        <div className="mt-12 grid gap-10 border-t border-hairline pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="nav-label text-white/50">{t("navigation")}</h2>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="nav-label text-white/75 transition-colors duration-300 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="nav-label text-white/50">{t("legal")}</h2>
            <ul className="mt-5 space-y-3">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-white/65 transition-colors duration-300 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="nav-label text-white/50">{t("contact")}</h2>
            <ul className="mt-5 space-y-3 text-[13px] text-white/65">
              <li>
                <a
                  href={`mailto:${settings?.contactEmail || brand.email}`}
                  className="transition-colors hover:text-white"
                >
                  {settings?.contactEmail || brand.email}
                </a>
              </li>
              <li>{settings?.contactPhone || brand.phone}</li>
              <li>
                <a
                  href={whatsappUrl(settings?.whatsappNumber || brand.whatsappNumber, t("whatsappMessage"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-gold"
                >
                  <WhatsAppIcon className="size-3.5" />
                  {t("whatsapp")}
                  <ArrowUpRight className="size-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="nav-label text-white/50">{t("follow")}</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-lg border border-hairline text-white/65 transition-colors duration-300 hover:border-gold hover:text-gold"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
            <div className="mt-7">
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-hairline pt-6 text-[10px] uppercase tracking-[0.18em] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.name}. {t("rights")}
          </p>
          <p className="tagline">{brand.origin}</p>
        </div>
      </div>
    </footer>
  );
}
