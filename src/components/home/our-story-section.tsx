"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

export function OurStorySection() {
  const t = useTranslations("home");
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-60, reduced ? 0 : 60]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[70svh] items-center overflow-hidden border-y border-hairline"
    >
      <motion.div style={{ y }} className="pointer-events-none absolute -inset-y-20 inset-x-0">
        <Image
          src={brand.assets.story}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-obsidian/70" />
      </motion.div>

      <div className="container-wide relative z-10 flex flex-col items-center gap-5 py-20 text-center">
        <p className="tagline text-[10px] text-gold">{t("storyEyebrow")}</p>
        <p className="display display-md max-w-4xl text-white">{t("storyLine1")}</p>
        <p className="display display-md max-w-4xl text-white/85">{t("storyLine2")}</p>
        <TwoToneBar />
        <Link href="/a-propos" className="glass-btn group mt-2">
          {brand.slogan}
          <span className="arrow" aria-hidden="true">
            <ArrowRight className="size-4 rtl:rotate-180" />
          </span>
        </Link>
      </div>
    </section>
  );
}
