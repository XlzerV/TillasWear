import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-accent-deep">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>
        )}
      </div>
      {action && (
        <Link href={action.href} className="btn btn-solid shrink-0 !min-h-10 !py-2.5">
          {action.label}
          <ArrowUpRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  helper,
  tone = "light",
}: {
  label: string;
  value: string | number;
  helper?: string;
  tone?: "light" | "dark" | "accent";
}) {
  return (
    <div
      className={cn(
        "border p-5",
        tone === "dark"
          ? "border-ink bg-ink text-cream"
          : tone === "accent"
            ? "border-accent/30 bg-accent/10"
            : "border-line bg-white",
      )}
    >
      <p
        className={cn(
          "text-[9px] font-semibold uppercase tracking-[0.16em]",
          tone === "dark" ? "text-cream/45" : "text-muted",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "mt-2 font-display text-3xl tracking-tight",
          tone === "dark" ? "text-cream" : "text-ink",
        )}
      >
        {value}
      </p>
      {helper && (
        <p
          className={cn(
            "mt-1 text-[10px]",
            tone === "dark" ? "text-cream/40" : "text-muted",
          )}
        >
          {helper}
        </p>
      )}
    </div>
  );
}

export function AdminEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="border border-dashed border-line bg-white/50 px-6 py-14 text-center">
      <span className="mx-auto grid size-12 place-items-center border border-line font-display text-sm text-muted">
        TW
      </span>
      <h2 className="mt-4 font-display text-xl uppercase tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>
      {action && (
        <Link href={action.href} className="btn btn-outline mt-5 !min-h-10 !py-2.5">
          {action.label}
        </Link>
      )}
    </div>
  );
}
