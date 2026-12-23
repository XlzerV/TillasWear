import { cn } from "@/lib/utils";

/**
 * Thin radiating gold lines behind a half-circle.
 * Very subtle, used behind the hero poster.
 */
export function SunburstBackground({
  className,
  lines = 40,
}: {
  className?: string;
  lines?: number;
}) {
  return (
    <div
      className={cn("pointer-events-none absolute overflow-hidden", className)}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="sunburst-fade" cx="50%" cy="100%" r="75%">
            <stop offset="0%" stopColor="#C9A44C" stopOpacity="0.5" />
            <stop offset="65%" stopColor="#C9A44C" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#C9A44C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g stroke="url(#sunburst-fade)" strokeWidth="1">
          {Array.from({ length: lines }).map((_, index) => {
            const angle = (180 / (lines - 1)) * index;
            return (
              <line
                key={index}
                x1="300"
                y1="600"
                x2="300"
                y2="18"
                transform={`rotate(${angle - 90} 300 600)`}
              />
            );
          })}
        </g>
        <circle cx="300" cy="600" r="210" stroke="#C9A44C" strokeOpacity="0.22" />
        <circle cx="300" cy="600" r="300" stroke="#C9A44C" strokeOpacity="0.12" />
        <circle cx="300" cy="600" r="390" stroke="#C9A44C" strokeOpacity="0.07" />
      </svg>
    </div>
  );
}
