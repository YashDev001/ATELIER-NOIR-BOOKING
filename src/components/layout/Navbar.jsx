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

const DEFAULT_NAV_LINKS = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=MEN", label: "Menswear" },
  { href: "/shop?category=WOMEN", label: "Womenswear" },
  { href: "/shop?category=STREETWEAR", label: "Streetwear" },
  { href: "/shop?category=OUTERWEAR", label: "Outerwear" },
  { href: "/shop?category=KNITWEAR", label: "Knitwear" },
  { href: "/shop?category=DENIM", label: "Denim" },
  { href: "/shop?category=FOOTWEAR", label: "Footwear" },
  { href: "/shop?category=ACCESSORIES", label: "Accessories" },
  { href: "/gallery", label: "Gallery" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { itemCount, setIsOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cms, setCms] = useState(null);
  const [navLinks, setNavLinks] = useState(DEFAULT_NAV_LINKS);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setCms(d.settings);
      })
      .catch(() => {});

    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories?.length) {
          setNavLinks([
            { href: "/shop", label: "Shop All" },
            ...d.categories.map((c) => ({
              href: `/shop?category=${encodeURIComponent(c.slug)}`,
              label: c.name,
            })),
            { href: "/gallery", label: "Gallery" },
          ]);
        }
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
    <>
      <header className="no-print sticky top-0 z-40 border-b border-[#E5E1DA] bg-white/95 backdrop-blur-md">
        <div className="bg-[#111111] px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5F1E9]">
          {cms?.announcementText || "Complimentary express shipping over ₹1,999 · Code"}{" "}
          <span className="border-b border-[#F5F1E9]/50 pb-0.5 font-semibold text-white">
            {cms?.announcementCode || "WELCOME10"}
          </span>
        </div>

        {/* Primary Header Row */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-sm p-1.5 text-[#171717] transition hover:bg-[#F5F1E9] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 whitespace-nowrap font-display text-xl font-semibold tracking-[0.22em] text-[#111111] sm:text-2xl"
            >
              {cms?.brandLogoUrl ? (
                <img
                  src={cms.brandLogoUrl}
                  alt={cms?.brandName || "ATELIER NOIR"}
                  className="h-8 w-auto max-w-[140px] object-contain"
                />
              ) : null}
              <span>{cms?.brandName || "ATELIER NOIR"}</span>
            </Link>
          </div>

          {/* Centered Search Bar on Desktop */}
          <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coats, knitwear, denim, footwear..."
              className="h-10 w-full rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/45 pl-10 pr-4 text-xs tracking-wide text-[#171717] transition placeholder:text-[#777777] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </form>

          {/* Right Utility Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="rounded-sm p-2 text-[#171717] transition hover:bg-[#F5F1E9]"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </Link>

            {session?.user?.role === "ADMIN" && (
              <a
                href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/60 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#111111] transition hover:border-[#111111] sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </a>
            )}

            {session?.user ? (
              <div className="flex items-center gap-1">
                <Link
                  href="/account"
                  aria-label="Account"
                  className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium uppercase tracking-[0.1em] text-[#171717] transition hover:bg-[#F5F1E9]"
                >
                  <User className="h-4 w-4" strokeWidth={1.6} />
                  <span className="hidden sm:inline">
                    {session.user.name?.split(" ")[0] || "Account"}
                  </span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden rounded-sm p-2 text-[#777777] transition hover:bg-[#FEF2F2] hover:text-[#B91C1C] sm:block"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#171717] transition hover:bg-[#F5F1E9]"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setIsOpen(true)}
              aria-label="Open Cart"
              className="relative flex items-center gap-2 rounded-sm bg-[#111111] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-[#292929]"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span className="tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>

        {/* Category Navigation Bar (Desktop) */}
        <div className="hidden border-t border-[#E5E1DA] bg-white lg:block">
          <nav className="no-scrollbar mx-auto flex max-w-7xl items-center justify-center gap-7 overflow-x-auto px-8 py-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] transition-colors hover:text-[#111111]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex h-dvh w-80 max-w-[85vw] flex-col border-r border-[#E5E1DA] bg-white lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E5E1DA] px-5 py-4">
                <span className="font-display text-lg font-semibold tracking-[0.2em] text-[#111111]">
                  {cms?.brandName || "ATELIER NOIR"}
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-sm p-1.5 text-[#777777] hover:bg-[#F5F1E9] hover:text-[#111111]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="border-b border-[#E5E1DA] p-4">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search garments..."
                    className="h-10 w-full rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/50 pl-9 pr-3 text-sm text-[#171717] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </form>
              </div>

              <nav className="flex-1 space-y-0.5 overflow-y-auto bg-white p-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-[#E5E1DA]/50 px-2 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#171717] transition hover:bg-[#F5F1E9]/60"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#777777]" />
                  </Link>
                ))}
                {session?.user?.role === "ADMIN" && (
                  <a
                    href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 flex items-center justify-between rounded-sm bg-[#F5F1E9] px-3 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#111111]"
                  >
                    Admin Console
                    <ChevronRight className="h-4 w-4" />
                  </a>
                )}
              </nav>

              <div className="border-t border-[#E5E1DA] bg-[#F5F1E9]/50 p-4">
                <p className="font-display text-sm italic text-[#777777]">
                  {cms?.brandTagline || "Redefining Modern Luxury."}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
