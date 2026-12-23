import { cn } from "@/lib/utils";

/** Signature 96×4px bar: forest green left half, Kabyle gold right half. */
export function TwoToneBar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("two-tone-bar shrink-0", className)}
    >
      <span />
      <span />
    </span>
  );
}
