"use client";

import { Trash2 } from "lucide-react";

export function DeleteForm({
  action,
  id,
  label = "Supprimer",
  confirmMessage = "Confirmer la suppression ? Cette action est irréversible.",
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label?: string;
  confirmMessage?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 border border-red-200 bg-red-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-red-700 transition-colors hover:bg-red-600 hover:text-white"
      >
        <Trash2 className="size-3" />
        {label}
      </button>
    </form>
  );
}
