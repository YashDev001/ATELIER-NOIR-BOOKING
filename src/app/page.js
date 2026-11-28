import Link from "next/link";
import { ArrowRight, Star, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import connectDB from "@/lib/db";
import HeroBanner from "@/models/HeroBanner";
import Product from "@/models/Product";
import SiteSettings from "@/models/SiteSettings";
import ProductCard from "@/components/store/ProductCard";
import { Button } from "@/components/ui/Button";

export const revalidate = 60;

const CATEGORIES = [
  {
    name: "Menswear",
    slug: "MEN",
    image:
      "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Womenswear",
    slug: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1483985988635-76728399384a?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Streetwear",
    slug: "STREETWEAR",
    image:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Accessories",
    slug: "ACCESSORIES",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  },
];

function serializeProducts(docs) {
  return docs.map((p) => ({
    ...p,
    id: p._id.toString(),
    variants: (p.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
  }));
}

export default async function HomePage() {
  let banners = [];
  let newArrivals = [];
  let trending = [];
  let cms = null;

  try {
    await connectDB();
    const [bannerDocs, newDocs, trendingDocs, settingsDoc] = await Promise.all([
      HeroBanner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Product.find({ status: "ACTIVE" }).sort({ createdAt: -1 }).limit(4).lean(),
      Product.find({ status: "ACTIVE", isTrending: true }).limit(4).lean(),
      SiteSettings.findOne({ key: "default" }).lean(),
    ]);
    banners = bannerDocs;
    newArrivals = serializeProducts(newDocs);
    trending = serializeProducts(trendingDocs);
    cms = settingsDoc;
  } catch {
    // Graceful fallback if MongoDB isn't connected yet
  }

  const hero = banners[0] || {
    title: "AUTUMN / WINTER ARCHIVE",
    subtitle:
      "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
    ctaText: "Shop Collection",
    ctaLink: "/shop",
    imageUrl:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
  };

  const trustBadges = cms?.trustBadges?.length
    ? cms.trustBadges
    : [
        "Free express delivery on orders above ₹1,999",
        "14-day hassle-free returns & size exchanges",
        "Secure UPI, Cards, Netbanking & Cash on Delivery",
      ];

  const testimonials = cms?.testimonials?.length
    ? cms.testimonials
    : [
        {
          quote:
            "The heavyweight boxy hoodie holds its architectural shape even after months of wear. Unmatched fabric density.",
          author: "Rohan K., Mumbai",
        },
        {
          quote:
            "Finally a luxury Indian label that nails minimal tailoring without loud logos. The wool coat is extraordinary.",
          author: "Ananya S., New Delhi",
        },
        {
          quote:
            "Seamless checkout, fast express delivery, and packaging that feels like opening an art monograph.",
          author: "Vikram D., Bengaluru",
        },
      ];

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative h-[72vh] min-h-[500px] w-full overflow-hidden bg-[#111827]">
        <img
          src={hero.imageUrl}
          alt={hero.title}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/85 via-[#111827]/30 to-transparent" />
        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
          <span className="mb-3 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider text-white backdrop-blur-xs">
            {cms?.heroEyebrow || "Season 04 Editorial"}
          </span>
          <h1 className="max-w-2xl font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-neutral-200">
            {hero.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={hero.ctaLink}>
              <Button size="lg" variant="brand">
                {hero.ctaText}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/shop?category=STREETWEAR">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-white/10 text-white backdrop-blur-xs hover:bg-white hover:text-[#111827]"
              >
                Explore Streetwear
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-sm text-[#374151]">
            <Truck className="h-5 w-5 shrink-0 text-[#4F46E5]" />
            <span>{trustBadges[0]}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#374151]">
            <RotateCcw className="h-5 w-5 shrink-0 text-[#4F46E5]" />
            <span>{trustBadges[1]}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#374151]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#4F46E5]" />
            <span>{trustBadges[2]}</span>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              {cms?.categoryEyebrow || "Curated Departments"}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              {cms?.categoryTitle || "Shop by Category"}
            </h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-[#4F46E5] hover:underline">
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F3F4F6]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 flex items-center gap-2 text-white">
                <span className="text-base font-semibold tracking-wide">{cat.name}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="border-y border-[#E5E7EB] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                {cms?.newArrivalsEyebrow || "Fresh Off The Loom"}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                {cms?.newArrivalsTitle || "New Arrivals"}
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="text-sm font-semibold text-[#4F46E5] hover:underline"
            >
              Shop new &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Trending Deals */}
      {trending.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                {cms?.trendingEyebrow || "Most Coveted Pieces"}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                {cms?.trendingTitle || "Trending Now"}
              </h2>
            </div>
            <Link href="/shop" className="text-sm font-semibold text-[#4F46E5] hover:underline">
              Explore all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="bg-[#111827] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A5B4FC]">
              {cms?.testimonialsEyebrow || "Client Voices"}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {cms?.testimonialsTitle || "Worn by the Discerning"}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-6"
              >
                <div>
                  <div className="mb-4 flex gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-200">“{t.quote}”</p>
                </div>
                <p className="mt-6 text-xs font-semibold text-neutral-400">{t.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
