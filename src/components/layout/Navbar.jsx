"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Search,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=MEN", label: "Men" },
  { href: "/shop?category=WOMEN", label: "Women" },
  { href: "/shop?category=STREETWEAR", label: "Streetwear" },
  { href: "/shop?category=ACCESSORIES", label: "Accessories" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { itemCount, setIsOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setCms(d.settings);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
      <div className="bg-[#111827] py-1.5 text-center text-xs font-medium tracking-wide text-white">
        {cms?.announcementText || "Free express shipping on orders over ₹1,999 · Use code"}{" "}
        <span className="font-semibold text-[#A5B4FC]">
          {cms?.announcementCode || "WELCOME10"}
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger + Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="font-display text-xl font-semibold tracking-[0.18em] text-[#111827] sm:text-2xl"
          >
            {cms?.brandName || "ATELIER NOIR"}
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#6B7280] transition hover:text-[#111827]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Prominent Desktop Search + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="h-9 w-48 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] pl-9 pr-3 text-sm text-[#111827] transition placeholder:text-[#9CA3AF] focus:w-64 focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </form>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="rounded-lg p-2 text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <Heart className="h-5 w-5" />
          </Link>

          {session?.user?.role === "ADMIN" && (
            <a
              href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-[#111827] transition hover:border-[#4F46E5] hover:text-[#4F46E5] sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4 text-[#4F46E5]" />
              Admin
            </a>
          )}

          {session?.user ? (
            <div className="flex items-center gap-1">
              <Link
                href="/account"
                aria-label="Account"
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <User className="h-4 w-4" />
                <span className="hidden xl:inline">
                  {session.user.name?.split(" ")[0] || "Account"}
                </span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Sign out"
                title="Sign out"
                className="hidden rounded-lg p-2 text-[#6B7280] transition hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:block"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
            >
              Sign in
            </Link>
          )}

          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open Cart"
            className="relative flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#1F2937]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums text-xs font-semibold">{itemCount}</span>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
                <span className="font-display text-lg font-semibold tracking-[0.16em]">
                  ATELIER NOIR
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="border-b border-[#E5E7EB] p-4">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search garments..."
                    className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] pl-9 pr-3 text-sm focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                  />
                </form>
              </div>

              <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#F3F4F6]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </Link>
                ))}
                {session?.user?.role === "ADMIN" && (
                  <a
                    href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#4F46E5] hover:bg-[#EEF2FF]"
                  >
                    Admin Console
                    <ChevronRight className="h-4 w-4" />
                  </a>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
