"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ light = true }: { light?: boolean }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const other: Locale = locale === "fr" ? "ar" : "fr";

  function remember(next: Locale) {
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  }

  return (
    <div
      role="group"
      className={cn(
        "flex items-center gap-1 text-[10px] font-semibold tracking-[0.12em]",
        light ? "text-cream/60" : "text-muted",
      )}
      aria-label="Langue / اللغة"
    >
      <span className={cn(locale === "fr" && (light ? "text-cream" : "text-ink"))}>
        {localeLabels[locale]}
      </span>
      <span className="opacity-40">/</span>
      <Link
        href={pathname}
        locale={other}
        onClick={() => remember(other)}
        className={cn(
          "transition-colors hover:text-accent",
          light ? "text-cream/60" : "text-muted",
        )}
        aria-label={`${localeLabels[other]} — ${other === "ar" ? "العربية" : "Français"}`}
        lang={other}
      >
        {localeLabels[other]}
      </Link>
    </div>
  );
}
