"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { brand } from "@/config/brand";

const QUICK_LINKS = [
  { href: "/boutique", key: "products" },
  { href: "/boutique", key: "collection" },
  { href: "/a-propos", key: "ourStory" },
  { href: "/kabylie", key: "kabylie" },
] as const;

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("header");
  const ts = useTranslations("search");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const focusable = document.querySelectorAll<HTMLElement>(
          "[data-search-dialog] a, [data-search-dialog] button, [data-search-dialog] input",
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const links = QUICK_LINKS.filter((item) =>
    q ? t(item.key).toLowerCase().includes(q) : true,
  );
  const productMatches =
    !q || "hoodie tillas black-gold black-green-yellow black gold green yellow dtf".includes(q);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-obsidian/85 px-4 pt-[10vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ts("title")}
        data-search-dialog
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-[18px] border border-hairline bg-slate-900 fade-up"
      >
        <div className="flex items-center gap-3 border-b border-hairline px-5">
          <Search className="size-4 text-white/50" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={ts("placeholder")}
            aria-label={ts("placeholder")}
            className="h-14 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={ts("close")}
            className="rounded-md p-1.5 text-white/60 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-3 flex items-center gap-3">
            <TwoToneBar className="scale-75 origin-left" />
            <span className="tagline text-[10px] text-white/50">{ts("title")}</span>
          </div>

          {productMatches && (
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              {[
                { href: "/produit/hoodie-black-green-yellow", image: brand.assets.hoodieBlackGreenYellow, name: "Black-Green-Yellow" },
                { href: "/produit/hoodie-black-gold", image: brand.assets.hoodieBlackGold, name: "Black-Gold" },
              ].map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={onClose}
                  className="group flex items-center gap-3 rounded-xl bg-white p-3 text-obsidian transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                    <img src={p.image} alt={`Hoodie TILLAS — ${p.name}`} className="size-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="display text-sm">TILLAS</p>
                    <p className="text-[10px] text-obsidian/65">{p.name}</p>
                  </div>
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          )}

          <ul className="space-y-1">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[12px] uppercase tracking-[0.12em] text-white/75 transition-colors hover:bg-white/8 hover:text-white"
                >
                  {t(item.key)}
                  <ArrowUpRight className="size-3.5 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>

          {!links.length && !productMatches && (
            <p className="py-8 text-center text-sm text-white/55">{ts("empty")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
