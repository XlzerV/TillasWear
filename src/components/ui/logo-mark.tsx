import Image from "next/image";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/** Uploaded TILLAS logo symbol on obsidian. */
export function LogoMark({
  size = 28,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-[4px] bg-obsidian",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={brand.assets.logoSymbol}
        alt=""
        fill
        sizes={`${size}px`}
        priority={priority}
        className="object-cover"
      />
    </span>
  );
}
