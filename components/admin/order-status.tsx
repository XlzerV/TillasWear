import { cn, statusLabels, statusStyles, type OrderStatus } from "@/lib/utils";

export function OrderStatusBadge({
  status,
  size = "sm",
  dot = true,
  className,
}: {
  status: string;
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}) {
  const style = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border font-medium uppercase tracking-[0.06em]",
        size === "md" ? "px-2.5 py-1 text-[10px]" : "px-2 py-0.5 text-[9px]",
        style?.badge ?? "border-line bg-cream-deep text-muted",
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            style?.dot ?? "bg-muted",
          )}
        />
      )}
      {statusLabels[status] ?? status}
    </span>
  );
}

/**
 * Compact progress trail for the normal order flow
 * (Nouvelle → Confirmée → Expédiée → Livrée).
 * Returned/cancelled orders show the flow greyed out plus their terminal state.
 */
export function OrderStatusStepper({ status }: { status: string }) {
  const flow: OrderStatus[] = ["new", "confirmed", "shipped", "delivered"];
  const terminal = status === "returned" || status === "cancelled";
  const currentIndex = flow.indexOf(status as OrderStatus);

  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[9px] uppercase tracking-[0.08em]">
      {flow.map((step, index) => {
        const reached = currentIndex >= index;
        return (
          <li key={step} className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1",
                reached ? "text-ink" : "text-muted/70",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  reached ? statusStyles[step].dot : "bg-line",
                )}
              />
              {statusLabels[step]}
            </span>
            {index < flow.length - 1 && (
              <span className="h-px w-3 bg-line" aria-hidden="true" />
            )}
          </li>
        );
      })}
      {terminal && (
        <>
          <span className="h-px w-3 bg-line" aria-hidden="true" />
          <li
            className={cn(
              "inline-flex items-center gap-1 font-medium",
              statusStyles[status]?.soft ?? "text-muted",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                statusStyles[status]?.dot ?? "bg-muted",
              )}
            />
            {statusLabels[status] ?? status}
          </li>
        </>
      )}
    </ol>
  );
}
