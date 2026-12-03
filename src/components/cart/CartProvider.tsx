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
import { addItemAction, updateItemAction } from "@/app/actions/cart";
import { useI18n } from "@/i18n/I18nProvider";
import { metaContentId, trackMeta } from "@/lib/analytics/meta-pixel";
import type { Cart, ProductSummary } from "@/lib/commerce/types";

type CartContextValue = {
  cart: Cart | null;
  /** False until the visitor's cart has been loaded. */
  ready: boolean;
  demoMode: boolean;
  /** The catalogue, for "Pairs well with" suggestions in the cart. */
  suggestions: ProductSummary[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** Line id currently being updated, for per-line pending states. */
  pendingLineId: string | null;
  addItem: (merchandiseId: string, quantity?: number) => Promise<boolean>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  /** Shows a cart that changed outside the cart actions, e.g. a discount code added. */
  replaceCart: (cart: Cart) => void;
  notify: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

export function CartProvider({
  children,
  demoMode,
  suggestions,
}: {
  children: ReactNode;
  demoMode: boolean;
  suggestions: ProductSummary[];
}) {
  const { lang, dict } = useI18n();
  const [cart, setCart] = useState<Cart | null>(null);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [pendingLineId, setPendingLineId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const notify = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  // (Re)load the cart whenever the language changes, so product names follow it.
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/cart?lang=${lang}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { cart: null }))
      .then((data: { cart: Cart | null }) => {
        if (!cancelled) setCart(data.cart);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const addItem = useCallback(
    async (merchandiseId: string, quantity = 1) => {
      const result = await addItemAction(lang, merchandiseId, quantity);
      if (!result.ok) {
        notify(result.error);
        return false;
      }
      setCart(result.cart);
      notify(dict.cart.added);
      const line = result.cart.lines.find((l) => l.merchandise.id === merchandiseId);
      trackMeta("AddToCart", {
        content_ids: [metaContentId(merchandiseId)],
        content_type: "product",
        content_name: line?.merchandise.product.title,
        num_items: quantity,
        ...(line
          ? {
              value: Number(line.cost.amountPerQuantity.amount) * quantity,
              currency: line.cost.amountPerQuantity.currencyCode,
            }
          : {}),
      });
      return true;
    },
    [lang, dict, notify],
  );

  const updateItem = useCallback(
    async (lineId: string, quantity: number) => {
      setPendingLineId(lineId);
      try {
        const result = await updateItemAction(lang, lineId, quantity);
        if (result.ok) setCart(result.cart);
        else notify(result.error);
      } finally {
        setPendingLineId(null);
      }
    },
    [lang, notify],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      demoMode,
      suggestions,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      pendingLineId,
      addItem,
      updateItem,
      replaceCart: setCart,
      notify,
    }),
    [cart, ready, demoMode, suggestions, isOpen, pendingLineId, addItem, updateItem, notify],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">
        {toast}
      </p>
      {toast ? (
        <div className="toast" aria-hidden="true">
          {toast}
        </div>
      ) : null}
    </CartContext.Provider>
  );
}
