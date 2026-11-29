"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Check, Info } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/utils";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (message, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("atelier_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (i) =>
              typeof i?.productId === "string" &&
              /^[a-f0-9]{24}$/i.test(i.productId) &&
              typeof i?.variantId === "string" &&
              /^[a-f0-9]{24}$/i.test(i.variantId)
          );
          setItems(valid);
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("atelier_cart", JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (newItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.variantId === newItem.variantId);
      if (idx > -1) {
        const updated = [...prev];
        const nextQty = Math.min(
          updated[idx].quantity + (newItem.quantity || 1),
          newItem.maxStock || 99
        );
        updated[idx] = { ...updated[idx], quantity: nextQty };
        return updated;
      }
      return [...prev, { ...newItem, quantity: newItem.quantity || 1 }];
    });
    setIsOpen(true);
    showToast(`${newItem.productName || "Piece"} added to your bag`);
  };

  const updateQuantity = (variantId, quantity) => {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(quantity, i.maxStock || 99) }
          : i
      )
    );
  };

  const removeItem = (variantId) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
    showToast("Item removed from bag", "info");
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    setDiscount(0);
  };

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        itemCount,
        coupon,
        setCoupon,
        discount,
        setDiscount,
        amountToFreeShipping,
        freeShippingProgress,
        showToast,
      }}
    >
      {children}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 border border-[#292929] bg-[#111111] px-4 py-3 text-xs font-medium tracking-wide text-[#F5F1E9] shadow-lg transition-all"
        >
          {toast.type === "info" ? (
            <Info className="h-4 w-4 shrink-0 text-[#E5E1DA]" />
          ) : (
            <Check className="h-4 w-4 shrink-0 text-[#E5E1DA]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
