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
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all duration-200 hover:border-[#D1D5DB] hover:shadow-md"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3F4F6]"
      >
        <img
          src={hovered ? secondaryImage : primaryImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              -{discountPct}%
            </span>
          )}
          {product.isTrending && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#111827] shadow-xs">
              Trending
            </span>
          )}
        </div>

        <button
          onClick={toggleWishlist}
          aria-label="Save to wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#374151] shadow-xs transition hover:scale-105 hover:text-[#DC2626]"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {product.category}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1">
                {uniqueColors.slice(0, 4).map((c) => (
                  <span
                    key={c.colorHex}
                    title={c.colorName}
                    className="h-3 w-3 rounded-full border border-[#D1D5DB]"
                    style={{ backgroundColor: c.colorHex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-[#111827] hover:text-[#4F46E5]"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-3 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-base font-bold text-[#111827]">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="tabular-nums text-xs text-[#9CA3AF] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <Button
            onClick={handleQuickAdd}
            disabled={!hasStock}
            variant={added ? "brand" : "outline"}
            size="sm"
            className="w-full"
          >
            {!hasStock ? (
              "Out of Stock"
            ) : added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
