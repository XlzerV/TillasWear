"use client";

import { useState } from "react";
import {
  ORDER_STATUSES,
  cn,
  statusLabels,
  statusStyles,
} from "@/lib/utils";
import { updateOrderStatus } from "../../actions";

export function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [selected, setSelected] = useState(currentStatus);
  const changed = selected !== currentStatus;

  return (
    <form action={updateOrderStatus} className="p-4 sm:p-5">
      <input type="hidden" name="id" value={orderId} />

      <fieldset>
        <legend className="admin-label">Choisir un nouveau statut</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ORDER_STATUSES.map((status) => {
            const active = selected === status;
            const style = statusStyles[status];
            return (
              <label
                key={status}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 border px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.06em] transition-colors focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-1",
                  active
                    ? cn(style?.filterActive, "shadow-sm")
                    : "border-line bg-white text-muted hover:border-ink hover:text-ink",
                )}
              >
                <input
                  type="radio"
                  name="status"
                  value={status}
                  checked={active}
                  onChange={() => setSelected(status)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    active
                      ? "bg-white/80"
                      : style?.dot ?? "bg-muted",
                  )}
                />
                {statusLabels[status]}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-md text-[10px] text-muted">
          Le stock est décrémenté automatiquement à la commande et restauré
          lorsque la commande est annulée ou retournée. Vérifiez la disponibilité
          avant de confirmer.
        </p>
        <button
          type="submit"
          disabled={!changed}
          className="btn btn-solid !min-h-10 !py-2.5"
        >
          Enregistrer le statut
        </button>
      </div>

      <p
        className={cn(
          "mt-2 text-[10px]",
          changed ? "text-accent-deep" : "text-muted/70",
        )}
        aria-live="polite"
      >
        {changed
          ? `Nouveau statut sélectionné : ${statusLabels[selected] ?? selected} — cliquez sur « Enregistrer le statut » pour confirmer.`
          : "Statut actuel sélectionné. Choisissez un autre statut pour le modifier."}
      </p>
    </form>
  );
}
