"use client";

import { useEffect, useRef } from "react";
import { useCspNonce } from "./csp-nonce";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "flexible" | "compact";
        },
      ) => string;
      reset?: (widgetId?: string) => void;
    };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstileApi(nonce?: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      if (nonce) script.nonce = nonce;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Turnstile unavailable"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

type Props = {
  onTokenChange?: (token: string) => void;
  theme?: "light" | "dark" | "auto";
  /** Increment after submitting to get a fresh challenge; tokens are single-use. */
  resetSignal?: number;
};

/** Renders nothing until NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured. */
export function TurnstileWidget({ onTokenChange, theme = "light", resetSignal = 0 }: Props) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const container = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);
  const callback = useRef(onTokenChange);
  const nonce = useCspNonce();

  callback.current = onTokenChange;

  useEffect(() => {
    if (!siteKey || !container.current) return;
    let cancelled = false;
    loadTurnstileApi(nonce)
      .then(() => {
        if (cancelled || !container.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(container.current, {
          sitekey: siteKey,
          theme,
          callback: (token) => callback.current?.(token),
          "expired-callback": () => callback.current?.(""),
          "error-callback": () => callback.current?.(""),
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [siteKey, theme, nonce]);

  useEffect(() => {
    if (!resetSignal) return;
    callback.current?.("");
    if (widgetId.current && window.turnstile?.reset) {
      window.turnstile.reset(widgetId.current);
    }
  }, [resetSignal]);

  if (!siteKey) return null;
  return <div ref={container} className="cf-turnstile" aria-label="Vérification de sécurité" />;
}
