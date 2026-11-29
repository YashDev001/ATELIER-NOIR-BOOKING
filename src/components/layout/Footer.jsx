"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw } from "lucide-react";

export default function Footer() {
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setCms(d.settings);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="no-print border-t border-[#E5E1DA] bg-[#111111] text-[#E5E1DA]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-[0.22em] text-white">
            {cms?.brandName || "ATELIER NOIR"}
          </h3>
          <p className="mt-1 font-display text-sm italic text-[#E5E1DA]/75">
            Redefining Modern Luxury.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-[#E5E1DA]/65">
            {cms?.footerAbout ||
              "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes."}
          </p>
        </div>

        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-white">
            Collections
          </h4>
          <ul className="mt-5 space-y-2.5 text-xs text-[#E5E1DA]/70">
            <li>
              <Link href="/shop" className="transition hover:text-white">
                All Archives
              </Link>
            </li>
            <li>
              <Link href="/shop?category=MEN" className="transition hover:text-white">
                Menswear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=WOMEN" className="transition hover:text-white">
                Womenswear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=OUTERWEAR" className="transition hover:text-white">
                Outerwear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=STREETWEAR" className="transition hover:text-white">
                Streetwear
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-white">
            Client Services
          </h4>
          <ul className="mt-5 space-y-2.5 text-xs text-[#E5E1DA]/70">
            <li>
              <Link href="/account" className="transition hover:text-white">
                Order Tracking &amp; Returns
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="transition hover:text-white">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="transition hover:text-white">
                Checkout &amp; GST Billing
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-white">
                Private Member Access
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-white">
            Atelier Standards
          </h4>
          <ul className="mt-5 space-y-3.5 text-xs text-[#E5E1DA]/70">
            <li className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-[#F5F1E9]" strokeWidth={1.5} />
              <span>Complimentary express shipping over ₹1,999</span>
            </li>
            <li className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 shrink-0 text-[#F5F1E9]" strokeWidth={1.5} />
              <span>14-day returns &amp; complimentary size exchanges</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#F5F1E9]" strokeWidth={1.5} />
              <span>Encrypted Razorpay UPI, Cards &amp; COD</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-[11px] uppercase tracking-[0.18em] text-[#E5E1DA]/55">
        &copy; {new Date().getFullYear()}{" "}
        {cms?.copyrightText || "ATELIER NOIR. ALL RIGHTS RESERVED."}
      </div>
    </footer>
  );
}
