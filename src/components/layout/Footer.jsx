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
    <footer className="no-print border-t border-[#E7E5E4] bg-[#0F172A] text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="font-display text-lg font-semibold tracking-[0.22em] text-white">
            {cms?.brandName || "ATELIER NOIR"}
          </h3>
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            {cms?.footerAbout ||
              "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes."}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Collections
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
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
            <li>
              <Link href="/shop?category=DENIM" className="transition hover:text-white">
                Denim &amp; Knitwear
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Client Care
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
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
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Atelier Standards
          </h4>
          <ul className="mt-4 space-y-3 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-[#A5B4FC]" />
              <span>Free express shipping over ₹1,999</span>
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-[#A5B4FC]" />
              <span>14-day hassle-free returns</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#A5B4FC]" />
              <span>Razorpay UPI, Cards &amp; COD</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-[11px] tracking-[0.14em] text-slate-400">
        &copy; {new Date().getFullYear()} {cms?.copyrightText || "ATELIER NOIR. ALL RIGHTS RESERVED."}
      </div>
    </footer>
  );
}
