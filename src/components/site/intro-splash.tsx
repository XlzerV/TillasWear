"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { brand } from "@/config/brand";
import { TwoToneBar } from "@/components/ui/two-tone-bar";

const SESSION_KEY = "tw-splash-seen-v1";
const MAX_DURATION_MS = 1200;
const FADE_MS = 400;

/**
 * Full-screen misty-mountain intro. Shown once per browser session for at most
 * 1.2s, skippable on click/keypress. The hero is server-rendered underneath,
 * so this overlay never delays LCP.
 */
export function IntroSplash() {
  const t = useTranslations("splash");
  const [phase, setPhase] = useState<"hidden" | "visible" | "fading">("hidden");
  const dismissed = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Session storage may be blocked; splash still auto-dismisses.
    }
    setPhase("fading");
    window.setTimeout(() => setPhase("hidden"), FADE_MS);
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // ignore
    }
    setPhase("visible");
    const timer = window.setTimeout(dismiss, MAX_DURATION_MS);
    const onInteract = () => dismiss();
    window.addEventListener("pointerdown", onInteract, { once: true });
    window.addEventListener("keydown", onInteract, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
    };
  }, [dismiss]);

  if (phase === "hidden") return null;

  return (
    <div
      role="presentation"
      aria-hidden="true"
      onClick={dismiss}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-obsidian"
      style={
        phase === "fading"
          ? { animation: `splashFade ${FADE_MS}ms var(--ease-out) forwards` }
          : undefined
      }
    >
      <Image
        src={brand.assets.mountains}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/45 to-obsidian/85" />

      <p className="absolute top-7 text-[11px] font-semibold tracking-[0.32em] text-white/85 display">
        {brand.headerWordmark}
      </p>

      <div className="relative z-10 flex flex-col items-center gap-5 text-center fade-up">
        <p className="display display-lg text-white">{brand.heroWordmark}</p>
        <p className="tagline text-[11px] text-white/80 sm:text-[13px]">
          {brand.slogan}
        </p>
        <TwoToneBar />
      </div>

      <span className="absolute bottom-8 text-[10px] uppercase tracking-[0.2em] text-white/40">
        {t("skip")}
      </span>
    </div>
  );
}
