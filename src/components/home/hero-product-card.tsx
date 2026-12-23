"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { brand, heroColorways, hoodieSpecs } from "@/config/brand";

/**
 * White product card used in the hero: front/back hoodie composition,
 * colorway name, specs and interactive swatches that switch the composition.
 */
export function HeroProductCard({ initialIndex = 0 }: { initialIndex?: number }) {
  const [index, setIndex] = useState(initialIndex);
  const [hovered, setHovered] = useState(false);
  const colorway = heroColorways[index];
  const front = hovered ? colorway.back : colorway.front;
  const back = hovered ? colorway.front : colorway.back;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="card-light lift group relative flex w-[290px] shrink-0 snap-center flex-col overflow-hidden p-4 sm:w-[340px] lg:w-auto"
    >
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
          href="/produit/hoodie-tillas"
          aria-label={`${brand.heroWordmark} — ${colorway.name}`}
          className="grid size-8 place-items-center rounded-lg bg-obsidian/5 text-obsidian/70 transition-colors hover:bg-obsidian hover:text-white"
        >
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {/* Front + back composition */}
      <div className="relative mt-3 grid aspect-[4/3.6] grid-cols-[1.25fr_0.75fr] gap-1.5 overflow-hidden rounded-xl bg-slate-900">
        <div className="relative overflow-hidden rounded-lg bg-obsidian">
          <Image
            src={front}
            alt={`${brand.heroWordmark} — ${colorway.name} — face avant`}
            fill
            sizes="(max-width: 1024px) 45vw, 220px"
            className="object-cover object-center transition-opacity duration-400"
          />
          <span aria-hidden="true" className="absolute inset-x-0 top-0 flex h-[3px]">
            <span className="w-1/2" style={{ backgroundColor: colorway.swatch.primary }} />
            <span className="w-1/2" style={{ backgroundColor: colorway.swatch.secondary }} />
          </span>
        </div>
        <div className="relative overflow-hidden rounded-lg bg-obsidian">
          <Image
            src={back}
            alt={`${brand.heroWordmark} — ${colorway.name} — face arrière`}
            fill
            sizes="(max-width: 1024px) 28vw, 140px"
            className="object-cover object-center transition-opacity duration-400"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[3px]"
            style={{ backgroundColor: colorway.swatch.secondary }}
          />
        </div>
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
