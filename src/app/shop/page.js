"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const DEFAULT_CATEGORIES = [
  { slug: "MEN", name: "Menswear" },
  { slug: "WOMEN", name: "Womenswear" },
  { slug: "STREETWEAR", name: "Streetwear" },
  { slug: "OUTERWEAR", name: "Outerwear" },
  { slug: "KNITWEAR", name: "Knitwear" },
  { slug: "DENIM", name: "Denim" },
  { slug: "FOOTWEAR", name: "Footwear" },
  { slug: "ACCESSORIES", name: "Accessories" },
];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = [
  { name: "Black", hex: "#111111" },
  { name: "White", hex: "#FAFAFA" },
  { name: "Camel", hex: "#C19A6B" },
  { name: "Olive", hex: "#4B5320" },
  { name: "Ivory", hex: "#F4F1EA" },
  { name: "Grey", hex: "#8C8C88" },
];

function FilterPanel({
  categories,
  category,
  setCategory,
  size,
  setSize,
  color,
  setColor,
  maxPrice,
  setMaxPrice,
  clearFilters,
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#111827]">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => setCategory("ALL")}
            className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
              category === "ALL"
                ? "bg-[#EEF2FF] font-semibold text-[#4F46E5]"
                : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setCategory(cat.slug)}
              className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
                category === cat.slug
                  ? "bg-[#EEF2FF] font-semibold text-[#4F46E5]"
                  : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#111827]">
          Size
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(size === s ? "" : s)}
              className={`rounded-lg border py-2 text-xs font-semibold transition ${
                size === s
                  ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                  : "border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#111827]">
          Color
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((c) => (
            <button
              key={c.name}
              title={c.name}
              onClick={() => setColor(color === c.name ? "" : c.name)}
              className={`h-7 w-7 rounded-full border transition ${
                color === c.name
                  ? "ring-2 ring-[#4F46E5] ring-offset-2"
                  : "border-[#D1D5DB] hover:scale-105"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-[#111827]">
            Max Price
          </span>
          <span className="tabular-nums font-semibold text-[#4F46E5]">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={15000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#4F46E5]"
        />
      </div>

      <Button variant="outline" size="sm" onClick={clearFilters} className="w-full">
        <X className="h-3.5 w-3.5" /> Reset Filters
      </Button>
    </div>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "ALL";
  const initialSearch = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [maxPrice, setMaxPrice] = useState(15000);
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState(initialSearch);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories?.length) setCategories(d.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setCategory(searchParams.get("category") || "ALL");
    if (searchParams.get("search") !== null) {
      setSearch(searchParams.get("search") || "");
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (category !== "ALL") params.set("category", category);
      if (size) params.set("size", size);
      if (color) params.set("color", color);
      if (maxPrice < 15000) params.set("maxPrice", String(maxPrice));
      if (sort) params.set("sort", sort);
      if (search.trim()) params.set("search", search.trim());

      try {
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    }
    const timer = setTimeout(load, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, size, color, maxPrice, sort, search]);

  const clearFilters = () => {
    setCategory("ALL");
    setSize("");
    setColor("");
    setMaxPrice(15000);
    setSearch("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Toolbar */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Archive & Ready-to-Wear
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#111827]">
            The Collection
          </h1>
          <p className="mt-1 tabular-nums text-sm text-[#6B7280]">
            {loading ? "Loading..." : `${products.length} products available`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search garments..."
              className="pl-9"
            />
          </div>

          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-44">
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </Select>

          <Button
            variant="outline"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 rounded-xl border border-[#E5E7EB] bg-white p-5">
            <FilterPanel
              categories={categories}
              category={category}
              setCategory={setCategory}
              size={size}
              setSize={setSize}
              color={color}
              setColor={setColor}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              clearFilters={clearFilters}
            />
          </div>
        </aside>

        {/* Product Grid: 2 cols mobile/tablet, 4 cols desktop */}
        <div className="flex-1">
          {/* Active Filter Chips */}
          {(category !== "ALL" || size || color || maxPrice < 15000 || search.trim()) && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {category !== "ALL" && (
                <button
                  onClick={() => setCategory("ALL")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                >
                  Category: {category} <X className="h-3 w-3" />
                </button>
              )}
              {size && (
                <button
                  onClick={() => setSize("")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                >
                  Size: {size} <X className="h-3 w-3" />
                </button>
              )}
              {color && (
                <button
                  onClick={() => setColor("")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                >
                  Color: {color} <X className="h-3 w-3" />
                </button>
              )}
              {maxPrice < 15000 && (
                <button
                  onClick={() => setMaxPrice(15000)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                >
                  Under ₹{maxPrice.toLocaleString("en-IN")} <X className="h-3 w-3" />
                </button>
              )}
              {search.trim() && (
                <button
                  onClick={() => setSearch("")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                >
                  &ldquo;{search}&rdquo; <X className="h-3 w-3" />
                </button>
              )}
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-[#64748B] underline hover:text-[#0F172A]"
              >
                Clear all
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
              {[...Array(8)].map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-3"
                >
                  <div className="aspect-[4/5] animate-pulse rounded-lg bg-[#E5E7EB]" />
                  <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-[#E5E7EB]" />
                  <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white py-20 text-center">
              <p className="text-base font-semibold text-[#111827]">
                No garments match your filters
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Try adjusting your price range, size, or search query.
              </p>
              <Button variant="brand" onClick={clearFilters} className="mt-5">
                Clear All Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
                <span className="text-base font-semibold text-[#111827]">Filters</span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <FilterPanel
                  categories={categories}
                  category={category}
                  setCategory={setCategory}
                  size={size}
                  setSize={setSize}
                  color={color}
                  setColor={setColor}
                  maxPrice={maxPrice}
                  setMaxPrice={setMaxPrice}
                  clearFilters={clearFilters}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-16">Loading catalog...</div>}>
      <ShopContent />
    </Suspense>
  );
}
