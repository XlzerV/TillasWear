"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { brand } from "@/brand.config";

const STORAGE_KEY = "tw-announcement-dismissed";

export function AnnouncementBar({
  text,
  closeLabel,
  label,
}: {
  text: string;
  closeLabel: string;
  label: string;
}) {
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setVisible(false);
    } catch {
      // localStorage can be unavailable in private mode.
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`relative z-50 border-b border-accent/55 bg-ink text-cream transition-opacity duration-300 ${
        mounted ? "opacity-100" : "opacity-100"
      }`}
      role="region"
      aria-label={label}
    >
      <div className="container-wide flex min-h-9 items-center justify-center gap-3 py-2 pe-9">
        <span
          className="hidden size-[4px] rotate-45 bg-highlight sm:block"
          aria-hidden="true"
        />
        <p className="text-center text-[9px] font-medium uppercase leading-tight tracking-[0.22em] text-cream/90 sm:text-[10px]">
          {text}
        </p>
        <span
          className="brand-latin hidden text-[7px] text-accent/80 lg:block"
          aria-hidden="true"
        >
          {brand.collection}
        </span>
      </div>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          try {
            window.localStorage.setItem(STORAGE_KEY, "1");
          } catch {
            // ignore
          }
        }}
        aria-label={closeLabel}
        className="absolute inset-y-0 end-2 my-auto grid size-7 place-items-center text-cream/55 transition-colors hover:text-highlight focus-visible:text-highlight"
      >
        <X className="size-3.5" strokeWidth={1.4} />
      </button>
    </div>
  );
}
