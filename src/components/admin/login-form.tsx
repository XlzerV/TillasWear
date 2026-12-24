"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpStep, setTotpStep] = useState(false);
  const [totpChallenge, setTotpChallenge] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const token = turnstileToken;
    setTurnstileToken("");
    setTurnstileReset((value) => value + 1);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          turnstileToken: token,
          ...(totpStep ? { totpCode, totpChallenge } : {}),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Connexion impossible.");
        if (data.requiresTotp && data.totpChallenge) {
          setTotpStep(true);
          setTotpChallenge(data.totpChallenge);
        }
        return;
      }
      if (data.requiresTotp) {
        setTotpStep(true);
        if (data.totpChallenge) setTotpChallenge(data.totpChallenge);
        setError("");
        return;
      }
      window.location.assign("/admin");
      return;
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="admin-email" className="admin-label">
          Adresse email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="admin-input"
          placeholder="admin@tillaswear.com"
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="admin-label">
          Mot de passe
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="admin-input"
          placeholder="••••••••••"
        />
      </div>
      {totpStep && (
        <div>
          <label htmlFor="admin-totp" className="admin-label">
            Code d&apos;authentification à deux facteurs (6 chiffres)
          </label>
          <input
            id="admin-totp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={totpCode}
            onChange={(event) => setTotpCode(event.target.value.replace(/\D/g, ""))}
            className="admin-input"
            placeholder="000000"
          />
        </div>
      )}
      <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={turnstileReset} />
      {error && (
        <div
          className="flex items-start gap-2 border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="btn btn-solid mt-2 w-full"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : totpStep ? (
          "Valider le code 2FA"
        ) : (
          "Se connecter"
        )}
      </button>
    </form>
  );
}
