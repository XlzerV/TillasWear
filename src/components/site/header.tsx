"use client";

import { useCallback, useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/ui/logo-mark";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { useCart } from "@/components/cart/cart-provider";
import { LanguageSwitcher } from "./language-switcher";
import { SearchOverlay } from "./search-overlay";

const NAV_LINKS = [
  { href: "/boutique", key: "collection" },
  { href: "/a-propos", key: "ourStory" },
  { href: "/boutique", key: "products" },
  { href: "/kabylie", key: "kabylie" },
] as const;

export function Header() {
  const t = useTranslations("header");
  const pathname = usePathname();
  const { count, openCart, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled && !mobileOpen && !searchOpen;

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
          transparent
            ? "border-transparent bg-transparent"
            : "border-hairline bg-obsidian/90 backdrop-blur-md",
        )}
      >
        <div className="container-wide grid h-16 grid-cols-[1fr_auto] items-center gap-2 md:grid-cols-[1fr_auto_1fr]">
          {/* Left: mobile hamburger + logo mark + wordmark */}
          <div className="flex items-center gap-2.5 justify-self-start">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="-ms-2 grid size-10 place-items-center rounded-lg text-white/90 transition-colors hover:text-white md:hidden"
              aria-label={t("menu")}
              aria-expanded={mobileOpen}
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </button>
            <Link href="/" className="flex items-center gap-2.5" aria-label={brand.name}>
              <LogoMark size={26} priority />
              <span className="display text-[15px] tracking-[0.02em] text-white sm:text-[17px]">
                {brand.headerWordmark}
              </span>
            </Link>
          </div>

          {/* Center: desktop nav */}
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-7 lg:flex xl:gap-9"
          >
            {NAV_LINKS.map((link) => {
              const active =
                (link.key === "ourStory" && pathname === "/a-propos") ||
                (link.key === "kabylie" && pathname === "/kabylie") ||
                ((link.key === "collection" || link.key === "products") &&
                  pathname.startsWith("/boutique"));
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("nav-underline nav-label text-white/70", active && "is-active")}
                >
                  {t(link.key)}
                </Link>
              );
            })}
          </nav>

          {/* Right: search, cart, language */}
          <div className="flex items-center justify-self-end gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-9 place-items-center rounded-lg text-white/80 transition-colors duration-300 hover:text-white"
              aria-label={t("search")}
            >
              <Search className="size-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative grid size-9 place-items-center rounded-lg text-white/80 transition-colors duration-300 hover:text-white"
              aria-label={`${t("cart")}${hydrated && count > 0 ? ` (${count})` : ""}`}
            >
              <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
              {hydrated && count > 0 && (
                <span className="absolute -end-0.5 -top-0.5 grid size-[17px] place-items-center rounded-full bg-gold text-[9px] font-bold text-obsidian">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
            <div className="ms-1 hidden sm:block">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div
        className={cn(
          "fixed inset-0 z-[80] flex flex-col bg-obsidian text-white transition-opacity duration-500 md:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div className="container-wide flex h-16 items-center justify-between border-b border-hairline">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <LogoMark size={26} />
            <span className="display text-[15px]">{brand.headerWordmark}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid size-10 place-items-center rounded-lg border border-hairline text-white"
            aria-label={t("close")}
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>

        <nav
          aria-label={t("menu")}
          className="container-wide flex flex-1 flex-col justify-center gap-2 py-8"
        >
          {NAV_LINKS.map((link, index) => (
            <Link
              key={link.key}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="group flex items-baseline gap-4 border-b border-hairline py-4"
            >
              <span className="text-[10px] font-medium tracking-[0.2em] text-gold">
                0{index + 1}
              </span>
              <span className="display text-[9vw] leading-none text-white transition-colors duration-300 group-hover:text-gold">
                {t(link.key)}
              </span>
            </Link>
          ))}

          <div className="mt-8 flex flex-col gap-5">
            <TwoToneBar />
            <div className="flex items-center justify-between gap-4">
              <LanguageSwitcher />
              <span className="tagline text-[9px] text-white/55">{brand.slogan}</span>
            </div>
            <p className="tagline text-[9px] text-white/55">{brand.origin}</p>
          </div>
        </nav>
      </div>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
