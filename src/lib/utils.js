import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 1999
);
export const STANDARD_SHIPPING_FEE = 149;
export const GST_RATE = 0.12;

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `AN-${datePart}-${randPart}`;
}

export function calculateTotals(items, discount = 0) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
  const clampedDiscount = Math.min(Number(discount || 0), subtotal);
  const discountedSubtotal = Math.max(0, subtotal - clampedDiscount);
  const shippingFee =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD || discountedSubtotal === 0
      ? 0
      : STANDARD_SHIPPING_FEE;
  const tax = Math.round(discountedSubtotal * GST_RATE);
  const total = Math.round(discountedSubtotal + shippingFee + tax);

  return {
    subtotal,
    discount: clampedDiscount,
    shippingFee,
    tax,
    total,
  };
}
