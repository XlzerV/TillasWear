import { cn } from "@/lib/utils";

/**
 * A decorative row of hollow diamonds, used as a quiet separator.
 */
export function DiamondRow({
  count = 7,
  className,
  size = "sm",
}: {
  count?: number;
  className?: string;
  size?: "xs" | "sm" | "md";
}) {
  const dimension =
    size === "xs" ? "size-[3px]" : size === "md" ? "size-[7px]" : "size-[5px]";

  return (
    <div
      className={cn("flex items-center justify-center gap-2.5", className)}
      role="presentation"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "rotate-45 border border-accent/60",
            dimension,
            index === Math.floor(count / 2) && "border-highlight bg-highlight/80",
          )}
        />
      ))}
    </div>
  );
}
