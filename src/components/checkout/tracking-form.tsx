"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";

export function TrackingForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const token = turnstileToken;
    setTurnstileToken("");
    setTurnstileReset((value) => value + 1);
    try {
      const response = await fetch("/api/order/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone, turnstileToken: token }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        router.push(
          `/commande/${encodeURIComponent(orderNumber.trim())}?phone=${encodeURIComponent(phone.trim())}`,
        );
      } else {
        setError(
          data.error ||
            "Aucune commande ne correspond à ces informations.",
        );
      }
    } catch {
      setError("Impossible de vérifier la commande. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label className="label" htmlFor="track-order">
          Numéro de commande *
        </label>
        <input
          id="track-order"
          name="orderNumber"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder="TW-20261223-XXXXXX"
          className="field"
          required
          maxLength={40}
        />
      </div>
      <div>
        <label className="label" htmlFor="track-phone">
          Téléphone *
        </label>
        <input
          id="track-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="05 55 00 00 00"
          className={cn("field", error && "border-danger")}
          required
        />
      </div>
      {error && (
        <p className="text-[11px] text-danger" role="alert">
          {error}
        </p>
      )}
      <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={turnstileReset} />
      <button type="submit" disabled={loading} className="btn btn-solid w-full">
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <>
            Voir la commande
            <ArrowRight className="size-4 rtl:rotate-180" />
          </>
        )}
      </button>
    </form>
  );
}
