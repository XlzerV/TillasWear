import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/brand.config";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  tone = "light",
  compact = false,
  showSlogan = true,
}: {
  className?: string;
  tone?: "dark" | "light";
  compact?: boolean;
  showSlogan?: boolean;
}) {
  const t = useTranslations("nav");

  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 sm:gap-3",
        tone === "dark" ? "text-ink" : "text-cream",
        className,
      )}
    >
      <span
        className={cn(
          "relative size-9 shrink-0 overflow-hidden border sm:size-10",
          tone === "dark" ? "border-ink/15" : "border-cream/10",
        )}
        aria-hidden="true"
      >
        <Image
          src={brand.assets.logo}
          alt=""
          fill
          priority
          sizes="40px"
          className="object-contain"
        />
      </span>
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "brand-wordmark text-[15px] leading-none sm:text-[17px]",
            tone === "dark" ? "text-ink" : "text-cream",
          )}
        >
          {brand.wordmark}
        </span>
        {!compact && showSlogan && (
          <span
            className={cn(
              "brand-latin mt-1 hidden text-[6px] leading-none tracking-[0.3em] sm:block",
              tone === "dark" ? "text-ink/55" : "text-muted",
            )}
          >
            {t("slogan")}
          </span>
        )}
      </span>
    </Link>
  );
}
