import Image from "next/image";
import { brand } from "@/brand.config";
import { GoldDivider } from "@/components/brand/gold-divider";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink">
      <div className="flex w-48 flex-col items-center gap-5">
        <div className="relative size-16 overflow-hidden border border-cream/10">
          <Image
            src={brand.assets.logo}
            alt={brand.name}
            fill
            priority
            sizes="64px"
            className="object-contain"
          />
        </div>
        <p className="brand-wordmark text-[13px] text-cream">{brand.wordmark}</p>
        <GoldDivider className="w-32" />
        <p className="brand-latin text-[6px] text-muted">{brand.slogan}</p>
      </div>
    </div>
  );
}
