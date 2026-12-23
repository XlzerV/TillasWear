import { TwoToneBar } from "@/components/ui/two-tone-bar";
import { cn } from "@/lib/utils";

export function SectionTitle({
  eyebrow,
  title,
  align = "start",
  className,
}: {
  eyebrow?: string;
  title: string;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start",
        className,
      )}
    >
      {eyebrow && (
        <p className="tagline text-[10px] text-white/55">{eyebrow}</p>
      )}
      <h2 className="display display-md text-white">{title}</h2>
      <TwoToneBar />
    </div>
  );
}
