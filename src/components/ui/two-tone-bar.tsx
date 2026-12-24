import { cn } from "@/lib/utils";

/** Signature 96×4px bar: forest green (or obsidian for Black-Gold) left half, Kabyle gold right half. */
export function TwoToneBar({
  className,
  first = "forest",
}: {
  className?: string;
  first?: "forest" | "obsidian";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "two-tone-bar shrink-0",
        first === "obsidian" && "two-tone-bar-obsidian",
        className,
      )}
    >
      <span />
      <span />
    </span>
  );
}
