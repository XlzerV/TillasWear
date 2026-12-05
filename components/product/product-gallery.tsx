"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X, ZoomIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const t = useTranslations("product");
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const current = images[active];

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [zoomed]);

  return (
    <div>
      <div className="group relative aspect-[4/5] w-full overflow-hidden border border-line bg-surface">
        {current ? (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="absolute inset-0 block cursor-zoom-in"
            aria-label={`${t("zoom")} — ${active + 1} / ${Math.max(images.length, 1)}`}
          >
            <Image
              src={current}
              alt={name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
            />
            <span className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 border border-line bg-ink/85 px-2.5 py-1.5 text-[8px] font-medium uppercase tracking-[0.18em] text-cream/80 backdrop-blur-sm">
              <ZoomIn className="size-3" strokeWidth={1.4} />
              {active + 1} / {Math.max(images.length, 1)}
            </span>
          </button>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-muted">
            <span className="grid size-20 place-items-center border border-line brand-wordmark text-2xl text-cream">
              T
            </span>
            <span className="brand-latin text-[8px] text-muted">TillasWear</span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-4 gap-2" aria-label={t("gallery")}>
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-square overflow-hidden border bg-surface transition-all duration-300",
                active === index
                  ? "border-accent opacity-100"
                  : "border-line opacity-50 hover:opacity-100",
              )}
              aria-label={t("image", { index: index + 1, total: images.length })}
              aria-pressed={active === index}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="15vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {zoomed && current && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={name}
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            autoFocus
            className="absolute end-4 top-4 z-10 grid size-10 place-items-center border border-line bg-ink/80 text-cream transition-colors hover:border-accent hover:text-accent"
            aria-label={t("close")}
          >
            <X className="size-5" strokeWidth={1.4} />
          </button>
          <div
            className="relative h-full max-h-[88vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={current}
              alt={name}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
