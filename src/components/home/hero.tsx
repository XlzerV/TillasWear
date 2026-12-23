"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { brand, craftDetails, paletteLegend } from "@/config/brand";
import { LogoMark } from "@/components/ui/logo-mark";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { HeroProductCard } from "./hero-product-card";

export function Hero() {
  const t = useTranslations("home");
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const mistY = useTransform(scrollY, [0, 700], [0, prefersReducedMotion ? 0 : 90]);

  return (
    <section className="relative -mt-16 flex min-h-[100svh] flex-col overflow-hidden bg-obsidian pt-16">
      {/* Misty mountains background with slow parallax */}
      <motion.div
        style={{ y: mistY }}
        className="pointer-events-none absolute -inset-y-16 inset-x-0 z-0"
      >
        <Image
          src={brand.assets.heroBg}
          alt=""
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/40 via-obsidian/30 to-obsidian/90" />
      </motion.div>

      <div className="container-wide relative z-10 flex flex-1 flex-col items-center justify-center gap-8 pb-24 pt-12 text-center md:gap-10 md:pt-16">
        <div className="fade-up flex flex-col items-center gap-4 sm:gap-5">
          <h1 className="display display-lg text-white">{brand.heroWordmark}</h1>
          <p className="tagline text-[10px] text-white/85 sm:text-[13px]">
            {brand.slogan}
          </p>
          <TwoToneBar />
          <Link href="/boutique" className="glass-btn group mt-2">
            {t("explore")}
            <span className="arrow" aria-hidden="true">
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.6} />
            </span>
          </Link>
        </div>

        {/* Two white product cards */}
        <div className="fade-up -mx-5 flex w-[calc(100%+40px)] snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:w-full lg:max-w-[760px] lg:justify-center lg:gap-6 lg:overflow-visible lg:px-0">
          <HeroProductCard initialIndex={0} />
          <HeroProductCard initialIndex={1} />
        </div>
      </div>

      {/* Bottom row: desktop palette legend + craft details, centered origin mark */}
      <div className="container-wide relative z-10 grid grid-cols-1 items-end gap-6 pb-7 lg:grid-cols-3 lg:pb-9">
        <div className="hidden flex-col gap-2 lg:flex">
          {paletteLegend.map((item) => (
            <div key={item.hex} className="flex items-center gap-2.5">
              <span
                className="size-2.5 rounded-full border border-white/25"
                style={{ backgroundColor: item.hex }}
                aria-hidden="true"
              />
              <span className="text-[10px] uppercase tracking-[0.14em] text-white/65">
                {item.name} <span className="text-white/40">{item.hex}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-self-center gap-2">
          <LogoMark size={26} />
          <p className="tagline text-[9px] text-white/70 sm:text-[10px]">
            {brand.origin}
          </p>
        </div>

        <div className="hidden flex-col items-end gap-1.5 text-end lg:flex">
          {craftDetails.map((line) => (
            <p key={line} className="text-[10px] uppercase tracking-[0.14em] text-white/65">
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
