import { cn } from "@/lib/utils";

export function Marquee({
  text,
  className,
  accent = false,
}: {
  text: string;
  className?: string;
  accent?: boolean;
}) {
  const group = (
    <div className="flex shrink-0 items-center">
      {Array.from({ length: 4 }).map((_, index) => (
        <span key={index} className="flex items-center">
          <span>{text}</span>
          <span
            className={cn(
              "mx-[0.18em] select-none font-sans text-[0.3em]",
              accent ? "text-accent" : "text-current opacity-40",
            )}
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn("overflow-hidden whitespace-nowrap", className)}
      role="img"
      aria-label={text}
    >
      <div className="marquee-track">
        <div aria-hidden="true">{group}</div>
        <div aria-hidden="true">{group}</div>
      </div>
    </div>
  );
}
