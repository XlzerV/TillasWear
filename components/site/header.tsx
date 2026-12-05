"use client";

import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { brand } from "@/brand.config";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { GoldDivider } from "@/components/brand/gold-divider";
import { useCart } from "@/components/cart/cart-provider";
import { LanguageSwitcher } from "./language-switcher";

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { count, openCart, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const links = [
    { href: "/", label: t("home") },
    { href: "/boutique", label: t("shop") },
    { href: "/a-propos", label: t("about") },
  ];

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
          transparent
            ? "border-transparent bg-transparent"
            : "border-line bg-ink/95 backdrop-blur-md",
        )}
      >
        <div className="container-wide grid h-[68px] grid-cols-[1fr_auto_1fr] items-center md:h-[76px]">
          <div className="flex items-center justify-self-start">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="-ms-2 grid size-10 place-items-center text-cream md:hidden"
              aria-label={t("menu")}
              aria-expanded={mobileOpen}
            >
              <Menu className="size-5" strokeWidth={1.4} />
            </button>

            <nav aria-label={t("main")} className="hidden items-center gap-8 md:flex">
              {links.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "link-underline text-[9px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 hover:text-cream",
                      active ? "text-cream" : "text-muted",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="justify-self-center">
            <Logo />
          </div>

          <div className="flex items-center justify-self-end gap-1 sm:gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 items-center gap-2 px-2 text-cream transition-colors duration-300 hover:text-accent"
              aria-label={`${t("cart")}${hydrated && count > 0 ? ` (${count})` : ""}`}
            >
              <ShoppingBag className="size-[19px]" strokeWidth={1.4} />
              <span className="hidden text-[9px] font-medium uppercase tracking-[0.2em] lg:inline">
                {t("cart")}
              </span>
              {hydrated && count > 0 && (
                <span className="absolute -end-1 -top-0.5 grid size-4 place-items-center bg-highlight text-[8px] font-bold text-ink">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div
        className={cn(
          "fixed inset-0 z-[70] flex flex-col bg-ink text-cream transition-opacity duration-500 md:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div className="container-wide flex h-[68px] items-center justify-between border-b border-line">
          <Logo />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid size-10 place-items-center border border-line text-cream transition-colors hover:border-accent hover:text-accent"
            aria-label={t("close")}
          >
            <X className="size-5" strokeWidth={1.4} />
          </button>
        </div>

        <nav
          className="container-wide flex flex-1 flex-col justify-center py-10"
          aria-label={t("mobile")}
        >
          {links.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="group flex items-baseline gap-4 border-b border-line py-5"
            >
              <span className="text-[9px] font-medium tracking-[0.2em] text-accent">
                0{index + 1}
              </span>
              <span className="display text-[10vw] leading-none text-cream transition-colors duration-300 group-hover:text-accent sm:text-5xl">
                {link.label}
              </span>
            </Link>
          ))}

          <div className="mt-10">
            <GoldDivider />
            <div className="mt-6 flex items-center justify-between gap-4">
              <LanguageSwitcher light />
              <span className="brand-latin text-[7px] text-muted">
                {t("collection")}
              </span>
            </div>
            <p className="brand-latin mt-4 text-[7px] text-accent/80">{brand.origin}</p>
          </div>
        </nav>
      </div>
    </>
  );
}
