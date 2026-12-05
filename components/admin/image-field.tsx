"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Trash2, Upload, X } from "lucide-react";

export function ImageField({
  initialImages = [],
  max = 8,
  hint = "JPG, PNG, WebP ou AVIF — 8 Mo max par image.",
}: {
  initialImages?: string[];
  max?: number;
  hint?: string;
}) {
  const [existingImages, setExistingImages] = useState<string[]>(initialImages);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  }

  function clearSelection() {
    setPreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-4">
      <input
        type="hidden"
        name="existingImages"
        value={JSON.stringify(existingImages)}
      />

      {existingImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {existingImages.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="group relative aspect-square overflow-hidden border border-line bg-cream-deep"
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
              {index === 0 && (
                <span className="absolute start-1 top-1 bg-ink px-1.5 py-0.5 text-[8px] uppercase tracking-[0.06em] text-cream">
                  Principale
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  setExistingImages((current) =>
                    current.filter((_, i) => i !== index),
                  )
                }
                className="absolute end-1 top-1 grid size-6 place-items-center bg-ink/80 text-cream transition-colors hover:bg-red-600"
                aria-label="Supprimer l'image"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {previews.length > 0 && (
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            Nouvelles images ({previews.length})
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {previews.map((url, index) => (
              <div
                key={url}
                className="relative aspect-square overflow-hidden border border-accent/50 bg-cream-deep"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                <span className="absolute start-1 top-1 bg-accent px-1.5 py-0.5 text-[8px] uppercase tracking-[0.06em] text-ink">
                  {index + 1}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={clearSelection}
            className="mt-2 inline-flex items-center gap-1 text-[10px] text-red-600 hover:underline"
          >
            <Trash2 className="size-3" />
            Effacer la sélection
          </button>
        </div>
      )}

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-line bg-cream/40 px-4 py-8 text-center transition-colors hover:border-ink">
        <Upload className="size-5 text-muted" />
        <span className="text-[11px] font-medium">
          Choisir des images sur votre appareil
        </span>
        <span className="text-[10px] text-muted">{hint}</span>
        <input
          ref={fileInputRef}
          type="file"
          name="images"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={handleFiles}
          className="sr-only"
        />
      </label>

      <div>
        <label htmlFor="imageUrls" className="admin-label">
          URLs d&apos;images externes
        </label>
        <textarea
          id="imageUrls"
          name="imageUrls"
          rows={3}
          className="admin-input resize-y"
          placeholder={"https://exemple.com/image-1.jpg\n/uploads/image-2.jpg"}
        />
        <p className="mt-1 text-[10px] text-muted">
          Une URL par ligne. Utile sur Vercel où l&apos;upload local n&apos;est pas
          conservé. {max} images maximum au total.
        </p>
      </div>
    </div>
  );
}
