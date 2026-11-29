"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Ruler,
  Star,
  ShieldCheck,
  Truck,
  Heart,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Textarea } from "@/components/ui/Input";
import ProductCard from "@/components/store/ProductCard";
import SizeGuideModal from "@/components/store/SizeGuideModal";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { addItem, setIsOpen } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      const res = await fetch(`/api/products/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
        setRelated(data.related || []);
        const firstVariant = data.product?.variants?.[0];
        if (firstVariant) {
          setSelectedColor(firstVariant.colorName);
          setSelectedSize(firstVariant.size);
        }
      }
      setLoading(false);
    }
    if (slug) loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#E5E7EB] lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="h-32 w-full animate-pulse rounded bg-[#E5E7EB]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-[#111827]">Garment not found</h1>
        <Button onClick={() => router.push("/shop")} className="mt-4">
          Back to Shop
        </Button>
      </div>
    );
  }

  const colors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );
  const sizesForColor = product.variants.filter((v) => v.colorName === selectedColor);
  const activeVariant =
    product.variants.find(
      (v) => v.colorName === selectedColor && v.size === selectedSize
    ) || sizesForColor[0];

  const handleAddToCart = (openDrawer = true) => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    addItem({
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      productName: product.name,
      image: product.images?.[0] || "",
      price: product.price,
      size: activeVariant.size,
      colorName: activeVariant.colorName,
      maxStock: activeVariant.stock,
      quantity,
    });
    if (!openDrawer) setIsOpen(false);
  };

  const handleBuyNow = () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    handleAddToCart(false);
    router.push("/checkout");
  };

  const handleWishlist = async () => {
    if (!session?.user) {
      window.location.href = "/login";
      return;
    }
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        rating,
        title: reviewTitle,
        comment: reviewComment,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setProduct((prev) => ({
        ...prev,
        reviews: [data.review, ...prev.reviews.filter((r) => r.id !== data.review.id)],
      }));
      setReviewTitle("");
      setReviewComment("");
      setReviewMsg("Thank you for your review.");
    } else {
      setReviewMsg(data.error || "Unable to submit review.");
    }
  };

  const inStock = activeVariant && activeVariant.stock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-10 lg:px-8 lg:pb-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#777777]">
        <a href="/" className="transition hover:text-[#111111]">Home</a>
        <span>/</span>
        <a href="/shop" className="transition hover:text-[#111111]">Shop</a>
        <span>/</span>
        <a
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="transition hover:text-[#111111]"
        >
          {product.category}
        </a>
        <span>/</span>
        <span className="truncate font-medium text-[#111111]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="flex flex-col-reverse gap-4 lg:col-span-7 lg:flex-row">
          <div className="flex gap-3 overflow-x-auto lg:flex-col">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`h-20 w-16 shrink-0 overflow-hidden rounded-sm border-2 transition ${
                  activeImage === i
                    ? "border-[#111111]"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <div className="group relative aspect-[4/5] flex-1 overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#EAE5DC]">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              className="absolute inset-0 h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
        </div>

        {/* Right: Sticky Info Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-sm border border-[#E5E1DA] bg-white p-6 sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                {product.category}
              </span>
              {inStock ? (
                <Badge variant={activeVariant.stock <= 5 ? "warning" : "success"}>
                  {activeVariant.stock <= 5
                    ? `Only ${activeVariant.stock} left`
                    : "In Stock"}
                </Badge>
              ) : (
                <Badge variant="danger">Out of Stock</Badge>
              )}
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <span className="tabular-nums text-2xl font-bold text-[#111827]">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="tabular-nums text-sm text-[#9CA3AF] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              {product.reviewCount > 0 && (
                <span className="ml-auto flex items-center gap-1 text-xs font-medium text-[#374151]">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums">{product.avgRating}</span>
                  <span className="text-[#6B7280]">({product.reviewCount})</span>
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">
              {product.description}
            </p>

            {/* Color Pills */}
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#111827]">
                Color: <span className="font-normal text-[#6B7280]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c.colorName}
                    onClick={() => {
                      setSelectedColor(c.colorName);
                      const firstForColor = product.variants.find(
                        (v) => v.colorName === c.colorName
                      );
                      if (firstForColor) setSelectedSize(firstForColor.size);
                    }}
                    className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
                      selectedColor === c.colorName
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E1DA] bg-white text-[#171717] hover:border-[#111111]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#E5E1DA]"
                      style={{ backgroundColor: c.colorHex }}
                    />
                    {c.colorName}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Pills */}
            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111]">
                  Select Size
                </p>
                <button
                  onClick={() => setSizeGuideOpen(true)}
                  className="flex items-center gap-1 text-xs font-medium text-[#111111] underline underline-offset-4 hover:text-[#777777]"
                >
                  <Ruler className="h-3.5 w-3.5" /> Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {sizesForColor.map((v) => {
                  const outOfStock = v.stock <= 0;
                  const active = activeVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      disabled={outOfStock}
                      onClick={() => setSelectedSize(v.size)}
                      className={`rounded-sm border py-2.5 text-xs font-medium transition ${
                        active
                          ? "border-[#111111] bg-[#111111] text-white"
                          : outOfStock
                          ? "cursor-not-allowed border-[#E5E1DA] bg-[#F5F1E9]/50 text-[#777777]/60 line-through"
                          : "border-[#E5E1DA] bg-white text-[#171717] hover:border-[#111111]"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + CTAs */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2.5 text-[#374151] hover:text-[#111827]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums w-8 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(activeVariant?.stock || 10, q + 1))
                    }
                    className="px-3 py-2.5 text-[#374151] hover:text-[#111827]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  onClick={() => handleAddToCart(true)}
                  disabled={!inStock}
                  size="lg"
                  className="flex-1"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {inStock ? "Add to Cart" : "Out of Stock"}
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleWishlist}
                  aria-label="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </Button>
              </div>

              <Button
                variant="brand"
                size="lg"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="w-full"
              >
                <Zap className="h-4 w-4" /> Buy Now
              </Button>
            </div>

            {/* Fabric & Trust Badges */}
            <div className="mt-6 space-y-3 border-t border-[#E5E7EB] pt-5 text-xs text-[#4B5563]">
              {product.fabric && (
                <div>
                  <span className="font-semibold text-[#111827]">Fabric: </span>
                  {product.fabric}
                </div>
              )}
              {product.careInstructions && (
                <div>
                  <span className="font-semibold text-[#111827]">Care: </span>
                  {product.careInstructions}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/50 p-3 text-xs text-[#171717]">
                  <Truck className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.6} />
                  <span>Free delivery over ₹1,999</span>
                </div>
                <div className="flex items-center gap-2 rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/50 p-3 text-xs text-[#171717]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.6} />
                  <span>14-day easy exchange</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-[#E5E1DA] pt-12">
        <h2 className="font-display text-3xl font-semibold text-[#111111]">Client Reviews</h2>
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {product.reviews.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                No reviews yet. Be the first to review this piece.
              </p>
            ) : (
              product.reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {[...Array(r.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs text-[#9CA3AF]">
                      {new Date(r.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  {r.title && (
                    <p className="mt-2 text-sm font-semibold text-[#111827]">{r.title}</p>
                  )}
                  <p className="mt-1 text-sm text-[#4B5563]">{r.comment}</p>
                  <p className="mt-2 text-xs font-medium text-[#6B7280]">
                    — {r.user?.name || "Verified Buyer"}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
            <h3 className="text-sm font-semibold text-[#111827]">Write a Review</h3>
            {session?.user ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setRating(num)}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          num <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-[#D1D5DB]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <Input
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline (optional)"
                />
                <Textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on fit, fabric, and finish..."
                  required
                />
                <Button type="submit" variant="brand" className="w-full">
                  Submit Review
                </Button>
                {reviewMsg && <p className="text-xs text-[#4B5563]">{reviewMsg}</p>}
              </form>
            ) : (
              <p className="mt-3 text-sm text-[#6B7280]">
                Please{" "}
                <a href="/login" className="font-medium text-[#111111] underline underline-offset-4">
                  sign in
                </a>{" "}
                to leave a review.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#E5E7EB] pt-12">
          <h2 className="mb-6 text-2xl font-bold text-[#111827]">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#E5E7EB] bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#6B7280]">{product.name}</p>
          <p className="tabular-nums text-base font-bold text-[#111827]">
            {formatPrice(product.price)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            onClick={() => handleAddToCart(true)}
            disabled={!inStock}
            size="sm"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {inStock ? "Add" : "Out"}
          </Button>
          <Button
            variant="brand"
            size="sm"
            onClick={handleBuyNow}
            disabled={!inStock}
          >
            Buy Now
          </Button>
        </div>
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}
