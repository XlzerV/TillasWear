"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  /** Full unit price including the DTF supplement when selected. */
  unitPrice: number;
  image: string;
  size: string;
  color: string;
  dtf: boolean;
  /** null means this product does not offer the DTF finish. */
  dtfEnabled?: boolean;
  /** Per-product DTF supplement in DA; undefined falls back to the global fee. */
  dtfFee?: number | null;
  quantity: number;
  stock: number;
};

type AddItemInput = Omit<CartItem, "key" | "unitPrice" | "price"> & {
  price: number;
  unitPrice?: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: AddItemInput) => void;
  setItemDtf: (key: string, dtf: boolean, dtfFee: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  showToast: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "tw-cart-v2";

function itemKey(item: Pick<CartItem, "productId" | "size" | "color" | "dtf">) {
  return `${item.productId}::${item.size}::${item.color}::${item.dtf ? "dtf" : "plain"}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed
              .filter(
                (item): item is CartItem =>
                  item &&
                  typeof item.productId === "string" &&
                  typeof item.name === "string" &&
                  typeof item.price === "number" &&
                  typeof item.quantity === "number",
              )
              .map((item) => ({
                ...item,
                dtf: Boolean(item.dtf),
                price: item.price,
                unitPrice:
                  typeof item.unitPrice === "number" ? item.unitPrice : item.price,
                key: itemKey({ ...item, dtf: Boolean(item.dtf) }),
              })),
          );
        }
      }
    } catch {
      // Corrupted local data should never break the storefront.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const addItem = useCallback(
    (incoming: AddItemInput) => {
      const dtf = Boolean(incoming.dtf);
      const key = itemKey({ ...incoming, dtf });
      const unitPrice = incoming.unitPrice ?? incoming.price + (dtf ? (incoming.dtfFee ?? 0) : 0);
      setItems((current) => {
        const existing = current.find((item) => item.key === key);
        if (existing) {
          return current.map((item) =>
            item.key === key
              ? {
                  ...item,
                  quantity: Math.min(
                    item.stock > 0 ? item.stock : 99,
                    item.quantity + incoming.quantity,
                  ),
                }
              : item,
          );
        }
        return [...current, { ...incoming, dtf, unitPrice, key }];
      });
      setIsOpen(true);
    },
    [],
  );

  const setItemDtf = useCallback(
    (key: string, dtf: boolean, dtfFee: number) => {
      setItems((current) => {
        const item = current.find((entry) => entry.key === key);
        if (!item || item.dtf === dtf) return current;
        const nextKey = itemKey({ ...item, dtf });
        const nextUnitPrice = item.price + (dtf ? (item.dtfFee ?? dtfFee) : 0);
        const others = current.filter((entry) => entry.key !== key);
        const existing = others.find((entry) => entry.key === nextKey);
        if (existing) {
          return others.map((entry) =>
            entry.key === nextKey
              ? {
                  ...entry,
                  quantity: Math.min(
                    entry.stock > 0 ? entry.stock : 99,
                    entry.quantity + item.quantity,
                  ),
                }
              : entry,
          );
        }
        return [...others, { ...item, dtf, unitPrice: nextUnitPrice, key: nextKey }];
      });
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key
          ? {
              ...item,
              quantity: Math.max(
                1,
                Math.min(quantity, item.stock > 0 ? item.stock : 99),
              ),
            }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.unitPrice ?? item.price) * item.quantity,
        0,
      ),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setItemDtf,
      updateQuantity,
      removeItem,
      clearCart,
      showToast,
    }),
    [
      items,
      count,
      subtotal,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setItemDtf,
      updateQuantity,
      removeItem,
      clearCart,
      showToast,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 transition-all duration-300 sm:bottom-8 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        {toast && (
          <div className="flex items-center gap-2.5 bg-ink px-4 py-3 text-[11px] font-medium uppercase tracking-[0.1em] text-cream shadow-xl">
            <Check className="size-3.5 text-accent" />
            {toast}
          </div>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
