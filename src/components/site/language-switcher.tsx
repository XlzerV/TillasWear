"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, localeLabels, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      aria-label="Language"
      className={cn("inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em]", className)}
    >
      {locales.map((target: Locale, index) => {
        const active = locale === target;
        return (
          <span key={target} className="inline-flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true" className="text-white/25">|</span>}
            <button
              type="button"
              onClick={() => router.replace(pathname, { locale: target })}
              aria-current={active ? "true" : undefined}
              className={cn(
                "rounded-sm px-1 py-1 uppercase transition-colors duration-300",
                active
                  ? "font-bold text-white"
                  : "font-normal text-white/55 hover:text-white/85",
              )}
            >
              {localeLabels[target]}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
