"use client";

import { useTranslations } from "next-intl";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { cn } from "@/lib/utils";

export function ValueStrip() {
  const t = useTranslations("home");
  const items = [
    t("valueHeavy"),
    t("valueBoxy"),
    t("valueUnisex"),
    t("valueShipping"),
  ];

  return (
    <section className="border-y border-hairline bg-slate-900" aria-label="Valeurs TillasWear">
      <div className="container-wide">
        <div className="flex justify-center py-6">
          <TwoToneBar />
        </div>
        <ul className="grid grid-cols-2 gap-y-6 pb-8 text-center lg:grid-cols-4 lg:gap-y-0">
          {items.map((item, index) => (
            <li
              key={item}
              className={cn(
                "px-3 text-center",
                index % 2 === 1 && "border-s border-hairline lg:border-s",
                index >= 2 && "lg:border-s",
              )}
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/80 sm:text-[12px]">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
