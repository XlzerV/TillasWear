import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const priceFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

export function formatPrice(value: number, currency = "DZD") {
  return `${priceFormatter.format(value).replace(/\u202f|\u00a0/g, " ")} ${currency}`;
}

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function stringifyArray(value: string[]): string {
  return JSON.stringify(value.filter(Boolean));
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function generateOrderNumber(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Algiers",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  const date = `${part("year")}${part("month")}${part("day")}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TW-${date}-${random}`;
}

export function whatsappUrl(number: string, message: string) {
  let clean = number.replace(/[^\d]/g, "");
  // Normalize Algerian local numbers (0XXXXXXXXX) to international format for wa.me.
  if (clean.startsWith("0") && clean.length === 10) {
    clean = `213${clean.slice(1)}`;
  }
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-DZ", {
    timeZone: "Africa/Algiers",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function truncate(value: string, length: number) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";

export const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
];

export const statusLabels: Record<string, string> = {
  new: "Nouvelle",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  returned: "Retournée",
  cancelled: "Annulée",
};

type StatusStyle = {
  /** Soft badge: background, text and border. */
  badge: string;
  /** Solid dot used in badges, chips and the stepper. */
  dot: string;
  /** Accent text color for terminal states. */
  soft: string;
  /** Solid pill used when a status is active. */
  filterActive: string;
};

export const statusStyles: Record<string, StatusStyle> = {
  new: {
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
    soft: "text-blue-600",
    filterActive: "border-blue-600 bg-blue-600 text-white",
  },
  confirmed: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    soft: "text-amber-600",
    filterActive: "border-amber-500 bg-amber-500 text-white",
  },
  shipped: {
    badge: "border-violet-200 bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
    soft: "text-violet-600",
    filterActive: "border-violet-600 bg-violet-600 text-white",
  },
  delivered: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    soft: "text-emerald-600",
    filterActive: "border-emerald-600 bg-emerald-600 text-white",
  },
  returned: {
    badge: "border-orange-200 bg-orange-50 text-orange-700",
    dot: "bg-orange-500",
    soft: "text-orange-600",
    filterActive: "border-orange-500 bg-orange-500 text-white",
  },
  cancelled: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
    soft: "text-red-600",
    filterActive: "border-red-600 bg-red-600 text-white",
  },
};

export const statusColors: Record<string, string> = Object.fromEntries(
  ORDER_STATUSES.map((status) => [status, statusStyles[status].badge]),
);
