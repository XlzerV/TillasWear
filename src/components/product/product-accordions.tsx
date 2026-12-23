"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
};

export function ProductAccordions({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="mt-8 border-t border-line">
      {items.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id} className="border-b border-line">
            <h2>
              <button
                type="button"
                id={`trigger-${item.id}`}
                aria-expanded={expanded}
                aria-controls={`panel-${item.id}`}
                onClick={() => setOpen(expanded ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 py-4 text-start transition-colors duration-300 hover:text-accent"
              >
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-cream">
                  {item.title}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3.5 shrink-0 text-accent transition-transform duration-300",
                    expanded && "rotate-180",
                  )}
                  strokeWidth={1.4}
                />
              </button>
            </h2>
            <div
              id={`panel-${item.id}`}
              role="region"
              aria-labelledby={`trigger-${item.id}`}
              hidden={!expanded}
              className="pb-5 text-[12px] leading-relaxed text-muted"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
