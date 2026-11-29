"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";

export default function ProductCard({ product, initialWishlisted = false }) {
  const { data: session } = useSession();
  const { addItem } = useCart();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [hovered, setHovered] = useState(false);
  const [added, setAdded] = useState(false);

  const primaryImage =
    product.images?.[0] || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800";
  const secondaryImage = product.images?.[1] || primaryImage;

  const defaultVariant =
    product.variants?.find((v) => v.stock > 0) || product.variants?.[0] || null;
  const hasStock = Boolean(defaultVariant && defaultVariant.stock > 0);

  const uniqueColors = [];
  const seen = new Set();
  for (const v of product.variants || []) {
    if (!seen.has(v.colorHex)) {
      seen.add(v.colorHex);
      uniqueColors.push(v);
    }
  }

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const isNew =
    product.createdAt &&
    Date.now() - new Date(product.createdAt).getTime() < 30 * 24 * 60 * 60 * 1000;

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!session?.user) {
      window.location.href = "/login";
      return;
    }
    setWishlisted(!wishlisted);
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!hasStock) return;
    addItem({
      productId: product.id,
      variantId: defaultVariant.id,
      slug: product.slug,
      productName: product.name,
      image: primaryImage,
      price: product.price,
      size: defaultVariant.size,
      colorName: defaultVariant.colorName,
      maxStock: defaultVariant.stock,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#E5E1DA] bg-white transition-colors duration-300 hover:border-[#111111]/45"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#F5F1E9]"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
            hovered && secondaryImage !== primaryImage
              ? "scale-[1.04] opacity-0"
              : "opacity-100 group-hover:scale-[1.04]"
          }`}
        />
        {secondaryImage !== primaryImage && (
          <img
            src={secondaryImage}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
              hovered ? "scale-[1.04] opacity-100" : "scale-100 opacity-0"
            }`}
          />
        )}

        {/* Minimal Luxury Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
          {product.isTrending && (
            <span className="rounded-sm bg-[#111111] px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-white">
              Bestseller
            </span>
          )}
          {!product.isTrending && isNew && (
            <span className="rounded-sm border border-[#E5E1DA] bg-white/95 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-[#111111]">
              New
            </span>
          )}
          {discountPct > 0 && (
            <span className="rounded-sm bg-[#292929] px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-[#F5F1E9]">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist Action */}
        <button
          onClick={toggleWishlist}
          aria-label="Save to wishlist"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E1DA] bg-white/90 text-[#171717] transition duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
        >
          <Heart
            className={`h-3.5 w-3.5 ${wishlisted ? "fill-[#111111] text-[#111111] group-hover:fill-current" : ""}`}
            strokeWidth={1.6}
          />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[#777777]">
              {product.category}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex shrink-0 items-center gap-1">
                {uniqueColors.slice(0, 3).map((c) => (
                  <span
                    key={c.colorHex}
                    title={c.colorName}
                    className="h-2.5 w-2.5 rounded-full border border-[#E5E1DA]"
                    style={{ backgroundColor: c.colorHex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="mt-2 line-clamp-2 min-h-[2.5rem] font-display text-base font-medium leading-snug text-[#171717] transition hover:text-[#777777] sm:text-lg"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-3 space-y-3 border-t border-[#E5E1DA]/70 pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="tabular-nums text-sm font-medium text-[#111111]">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="tabular-nums text-xs text-[#777777] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <Button
            onClick={handleQuickAdd}
            disabled={!hasStock}
            variant={added ? "secondary" : "default"}
            size="sm"
            className="w-full"
          >
            {!hasStock ? (
              "Sold Out"
            ) : added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
