"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { REGEX } from "@/lib/validators";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    subtotal,
    coupon,
    setCoupon,
    discount,
    setDiscount,
    amountToFreeShipping,
    freeShippingProgress,
  } = useCart();

  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!REGEX.COUPON.test(code)) {
      setPromoError("Promo code must be 3–20 alphanumeric characters.");
      return;
    }
    setApplying(true);
    setPromoError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.error || "Invalid coupon");
      } else {
        setCoupon(data.coupon);
        setDiscount(data.discount);
        setPromoCode("");
      }
    } catch {
      setPromoError("Could not validate coupon");
    } finally {
      setApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#E5E1DA] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E1DA] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#111111]" strokeWidth={1.6} />
                <h2 className="font-display text-xl font-semibold text-[#111111]">
                  Shopping Bag{" "}
                  <span className="tabular-nums font-sans text-xs font-normal text-[#777777]">
                    ({items.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                </h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close Cart"
                className="rounded-sm p-1.5 text-[#777777] transition hover:bg-[#F5F1E9] hover:text-[#111111]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-[#E5E1DA] bg-[#F5F1E9]/60 px-6 py-3.5">
              <p className="text-xs font-medium text-[#171717]">
                {amountToFreeShipping === 0 ? (
                  <span className="text-[#065F46]">
                    You have unlocked complimentary express shipping.
                  </span>
                ) : (
                  <>
                    Add{" "}
                    <span className="tabular-nums font-semibold text-[#111111]">
                      {formatPrice(amountToFreeShipping)}
                    </span>{" "}
                    more for complimentary express shipping.
                  </>
                )}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden bg-[#E5E1DA]">
                <div
                  className="h-full bg-[#111111] transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
                    <ShoppingBag className="h-6 w-6 text-[#9CA3AF]" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#111827]">
                    Your shopping bag is empty
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Discover our latest architectural silhouettes and essentials.
                  </p>
                  <Link href="/shop" onClick={() => setIsOpen(false)} className="mt-5">
                    <Button variant="brand">Browse Collection</Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {items.map((item) => (
                    <div key={item.variantId} className="flex gap-4 py-4">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="h-24 w-20 rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="line-clamp-2 text-sm font-semibold text-[#111827] hover:text-[#4F46E5]"
                            >
                              {item.productName}
                            </Link>
                            <button
                              onClick={() => removeItem(item.variantId)}
                              className="rounded-md p-1 text-[#9CA3AF] transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-[#6B7280]">
                            Size: {item.size} &middot; {item.colorName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white">
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              className="px-2.5 py-1 text-[#6B7280] hover:text-[#111827]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="tabular-nums px-2 text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              className="px-2.5 py-1 text-[#6B7280] hover:text-[#111827]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="tabular-nums text-sm font-bold text-[#111827]">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#E5E7EB] bg-white px-6 py-5">
                <form onSubmit={handleApplyCoupon} className="mb-3 flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    className="h-9 text-xs uppercase"
                  />
                  <Button type="submit" variant="outline" size="sm" disabled={applying}>
                    Apply
                  </Button>
                </form>
                {promoError && <p className="mb-2 text-xs text-[#DC2626]">{promoError}</p>}
                {coupon && (
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs text-[#047857]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="h-3.5 w-3.5" /> {coupon.code} applied
                    </span>
                    <button
                      onClick={() => {
                        setCoupon(null);
                        setDiscount(0);
                      }}
                      className="font-semibold underline"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#047857]">
                      <span>Discount</span>
                      <span className="tabular-nums">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#E5E7EB] pt-2.5 text-base font-bold text-[#111827]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">
                      {formatPrice(Math.max(0, subtotal - discount))}
                    </span>
                  </div>
                </div>

                <Link href="/checkout" onClick={() => setIsOpen(false)} className="mt-4 block">
                  <Button variant="brand" className="w-full" size="lg">
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
