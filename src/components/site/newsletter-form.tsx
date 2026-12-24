"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";

type Status = "idle" | "loading" | "success" | "error" | "already" | "invalid" | "limited";

export function NewsletterForm({ light = false }: { light?: boolean }) {
  const t = useTranslations("newsletter");
  const locale = useLocale();
  const uid = useId();
  const emailId = `newsletter-email-${uid}`;
  const messageId = `newsletter-message-${uid}`;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setStatus("invalid");
      setMessage(t("invalid"));
      return;
    }

    setStatus("loading");
    setMessage("");
    const token = turnstileToken;
    setTurnstileToken("");
    setTurnstileReset((value) => value + 1);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, turnstileToken: token }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setStatus("success");
        setMessage(t("success"));
        setEmail("");
      } else if (response.status === 409) {
        setStatus("already");
        setMessage(t("already"));
      } else if (response.status === 400) {
        setStatus("invalid");
        setMessage(t("invalid"));
      } else if (response.status === 429) {
        setStatus("limited");
        setMessage(t("rateLimited"));
      } else {
        setStatus("error");
        setMessage(t("error"));
      }
    } catch {
      setStatus("error");
      setMessage(t("error"));
    }
  }

  if (status === "success") {
    return (
      <div
        className={cn(
          "flex items-start gap-3 border p-4",
          light ? "border-cream/20 bg-cream/5" : "border-line bg-surface",
        )}
        role="status"
      >
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center bg-accent text-ink">
          <Check className="size-3.5" />
        </span>
        <p className={cn("text-sm", light ? "text-cream/80" : "text-ink/75")}>
          {message}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div
        className={cn(
          "flex border-b",
          light ? "border-cream/30 focus-within:border-accent" : "border-ink/30 focus-within:border-ink",
        )}
      >
        <label htmlFor={emailId} className="sr-only">
          {t("placeholder")}
        </label>
        <input
          id={emailId}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
          placeholder={t("placeholder")}
          aria-invalid={status === "invalid" || status === "error"}
          aria-describedby={messageId}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-4 text-sm outline-none",
            light
              ? "text-cream placeholder:text-cream/35"
              : "text-ink placeholder:text-muted/70",
          )}
          disabled={status === "loading"}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={cn(
            "flex shrink-0 items-center gap-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
            light ? "text-cream hover:text-accent" : "text-ink hover:text-accent-deep",
          )}
        >
          {status === "loading" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              {t("button")}
              <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.5} />
            </>
          )}
        </button>
      </div>
      <TurnstileWidget
        onTokenChange={setTurnstileToken}
        theme={light ? "dark" : "auto"}
        resetSignal={turnstileReset}
      />
      <p
        id={messageId}
        className={cn(
          "mt-2 min-h-4 text-[11px]",
          status === "error" || status === "invalid" || status === "limited"
            ? "text-red-500"
            : light
              ? "text-cream/60"
              : "text-muted",
        )}
        role={status === "error" ? "alert" : undefined}
        aria-live="polite"
      >
        {message || t("privacy")}
      </p>
    </form>
  );
}
