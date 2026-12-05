import { cn } from "@/lib/utils";

/**
 * A thin gold rule interrupted by a tiny yellow diamond.
 * The signature separator from the Tillas posters.
 */
export function GoldDivider({
  className,
  diamond = true,
}: {
  className?: string;
  diamond?: boolean;
}) {
  return (
    <div
      className={cn("flex w-full items-center gap-2", className)}
      role="presentation"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/70 to-accent/70" />
      {diamond && (
        <span className="size-[5px] rotate-45 bg-highlight shadow-[0_0_0_1px_rgba(255,224,27,0.15)]" />
      )}
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-accent/70 to-accent/70" />
    </div>
  );
}
