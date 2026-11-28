"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
    <footer className="no-print border-t border-[#E5E7EB] bg-[#111827] text-neutral-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-display text-lg font-semibold tracking-[0.24em] text-white">
            {cms?.brandName || "ATELIER NOIR"}
          </h3>
          <p className="mt-4 text-xs leading-relaxed text-neutral-400">
            {cms?.footerAbout ||
              "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes."}
          </p>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
            Collections
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link href="/shop?category=MEN" className="hover:text-white">
                Menswear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=WOMEN" className="hover:text-white">
                Womenswear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=STREETWEAR" className="hover:text-white">
                Streetwear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=ACCESSORIES" className="hover:text-white">
                Accessories
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
            Client Care
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link href="/account" className="hover:text-white">
                Order Tracking
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-white">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white">
                Checkout & GST Billing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
            Atelier Promise
          </h4>
          <p className="mt-4 text-xs leading-relaxed text-neutral-400">
            Complimentary shipping above ₹1,999. 14-day hassle-free returns & exchanges. Secure
            UPI, Cards, Netbanking & COD.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-[11px] tracking-[0.14em] text-neutral-400">
        &copy; {new Date().getFullYear()} {cms?.copyrightText || "ATELIER NOIR. ALL RIGHTS RESERVED."}
      </div>
    </footer>
  );
}
