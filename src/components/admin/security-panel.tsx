"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { disableTotp, enableTotp, type SecurityState } from "@/app/(admin)/admin/(dashboard)/securite/actions";

const initial: SecurityState = {};

export function SecurityPanel({
  enabled,
  secret,
  uri,
}: {
  enabled: boolean;
  secret: string;
  uri: string;
}) {
  const [enableState, enableAction, enablePending] = useActionState(enableTotp, initial);
  const [disableState, disableAction, disablePending] = useActionState(disableTotp, initial);

  if (enabled) {
    return (
      <form action={disableAction} className="mt-5 space-y-3 border-t border-line pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
          Désactiver la 2FA
        </p>
        <div>
          <label htmlFor="disable-password" className="admin-label">
            Mot de passe
          </label>
          <input
            id="disable-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="admin-input"
          />
        </div>
        <div>
          <label htmlFor="disable-code" className="admin-label">
            Code 2FA (6 chiffres)
          </label>
          <input
            id="disable-code"
            name="code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            className="admin-input"
          />
        </div>
        {disableState.error && <p className="text-xs text-red-600">{disableState.error}</p>}
        <button type="submit" disabled={disablePending} className="btn btn-solid w-fit">
          {disablePending && <Loader2 className="size-3.5 animate-spin" />}
          Désactiver la 2FA
        </button>
      </form>
    );
  }

  return (
    <form action={enableAction} className="mt-5 space-y-3 border-t border-line pt-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
        Activer la 2FA
      </p>
      <div className="border border-line bg-cream-deep/60 p-3">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted">Clé secrète</p>
        <code className="mt-1 block break-all font-mono text-xs font-semibold">{secret}</code>
        <p className="mt-2 break-all text-[10px] text-muted">{uri}</p>
      </div>
      <div>
        <label htmlFor="enable-code" className="admin-label">
          Code de vérification (6 chiffres)
        </label>
        <input
          id="enable-code"
          name="code"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          autoComplete="one-time-code"
          required
          className="admin-input"
        />
        <input type="hidden" name="secret" value={secret} />
      </div>
      {enableState.error && <p className="text-xs text-red-600">{enableState.error}</p>}
      {enableState.success && <p className="text-xs text-emerald-700">{enableState.success}</p>}
      <button type="submit" disabled={enablePending} className="btn btn-solid w-fit">
        {enablePending && <Loader2 className="size-3.5 animate-spin" />}
        Activer la 2FA
      </button>
    </form>
  );
}
