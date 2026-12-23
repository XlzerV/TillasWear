"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { brand, heroColorways, hoodieSpecs } from "@/config/brand";

/**
 * White product card used in the hero: real hoodie photo, colorway name,
 * specs and swatches that switch between the two official colorways.
 */
export function HeroProductCard({ initialIndex = 0 }: { initialIndex?: number }) {
  const [index, setIndex] = useState(initialIndex);
  const colorway = heroColorways[index];

  return (
    <article className="card-light lift group relative flex w-[290px] shrink-0 snap-center flex-col overflow-hidden p-4 sm:w-[340px] lg:w-auto">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="display text-[26px] leading-none text-obsidian">
            {brand.heroWordmark}
          </h3>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-obsidian/60">
            {colorway.name}
          </p>
        </div>
        <Link
          href={`/produit/${colorway.slug}`}
          aria-label={`${brand.heroWordmark} — ${colorway.name}`}
          className="grid size-8 place-items-center rounded-lg bg-obsidian/5 text-obsidian/70 transition-colors hover:bg-obsidian hover:text-white"
        >
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {/* New hoodie photo */}
      <div className="relative mt-3 aspect-[3/4] overflow-hidden rounded-xl bg-white">
        <Image
          key={colorway.id}
          src={colorway.front}
          alt={`${brand.heroWordmark} hoodie — ${colorway.name}`}
          fill
          sizes="(max-width: 1024px) 70vw, 320px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 flex h-[3px]">
          <span className="w-1/2" style={{ backgroundColor: colorway.swatch.primary }} />
          <span className="w-1/2" style={{ backgroundColor: colorway.swatch.secondary }} />
        </span>
      </div>

      <p className="mt-3 text-center text-[10px] font-medium tracking-[0.02em] text-obsidian/70">
        {hoodieSpecs}
      </p>

      <div className="mt-3 flex items-center justify-center gap-2.5 border-t border-obsidian/10 pt-3">
        {heroColorways.map((option, optionIndex) => {
          const active = optionIndex === index;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setIndex(optionIndex)}
              aria-label={option.name}
              aria-pressed={active}
              title={option.name}
              className={cn(
                "relative grid size-7 place-items-center rounded-full transition-transform duration-300 hover:scale-110",
                active ? "ring-2 ring-gold ring-offset-2 ring-offset-white" : "ring-1 ring-obsidian/15",
              )}
            >
              <span className="flex size-full overflow-hidden rounded-full">
                <span className="h-full w-1/2" style={{ backgroundColor: option.swatch.primary }} />
                <span className="h-full w-1/2" style={{ backgroundColor: option.swatch.secondary }} />
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
