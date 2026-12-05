"use client";

import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "./social-icons";

export function WhatsAppFloat({ number }: { number: string }) {
  const t = useTranslations("whatsapp");
  const href = `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(
    t("message"),
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("label")}
      className="group fixed bottom-24 end-5 z-40 flex items-center gap-0 overflow-hidden border border-accent/60 bg-ink text-cream transition-all duration-300 hover:border-accent hover:bg-accent hover:text-ink lg:bottom-7 lg:end-7"
    >
      <span className="grid size-12 place-items-center">
        <WhatsAppIcon className="size-5" />
      </span>
      <span className="hidden max-w-0 whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.18em] transition-all duration-300 group-hover:max-w-[180px] group-hover:pe-4 lg:block">
        {t("label")}
      </span>
    </a>
  );
}
