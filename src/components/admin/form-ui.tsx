"use client";

import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("admin-card", className)}>
      <div className="border-b border-line px-4 py-3.5 sm:px-5">
        <h2 className="font-display text-sm uppercase tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-[11px] text-muted">{description}</p>}
      </div>
      <div className="space-y-4 p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="admin-label">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[10px] text-muted">{hint}</p>}
    </div>
  );
}

export function FormAlert({
  state,
}: {
  state: { error?: string; success?: string };
}) {
  if (!state.error && !state.success) return null;
  const isError = Boolean(state.error);
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 border px-3.5 py-3 text-xs",
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
      )}
      {state.error ?? state.success}
    </div>
  );
}

export function SubmitButton({
  pending,
  children = "Enregistrer",
  className,
}: {
  pending: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn("btn btn-solid !min-h-10 !py-2.5", className)}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {pending ? "Enregistrement…" : children}
    </button>
  );
}

export function ToggleRow({
  name,
  label,
  description,
  defaultChecked,
  onChange,
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 border border-line bg-cream/40 p-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        onChange={(event) => onChange?.(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[#0b0b0b]"
      />
      <span>
        <span className="block text-[11px] font-semibold">{label}</span>
        <span className="mt-0.5 block text-[10px] text-muted">{description}</span>
      </span>
    </label>
  );
}
