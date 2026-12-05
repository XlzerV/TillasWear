import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { GoldDivider } from "./gold-divider";

/**
 * Small tracked label above a large tracked uppercase title,
 * followed by the signature gold divider.
 */
export function SectionTitle({
  label,
  title,
  description,
  align = "start",
  className,
  titleClassName,
  as: Heading = "h2",
}: {
  label?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center";
  className?: string;
  titleClassName?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {label && <p className="eyebrow">{label}</p>}
      <Heading
        className={cn(
          "display text-[clamp(2rem,5vw,4.6rem)] text-cream",
          titleClassName,
        )}
      >
        {title}
      </Heading>
      <GoldDivider className={align === "center" ? "max-w-xs" : "max-w-md"} />
      {description && (
        <p
          className={cn(
            "max-w-xl text-sm leading-relaxed text-muted",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
