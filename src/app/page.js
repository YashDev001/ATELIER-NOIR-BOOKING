import Link from "next/link";
import { ArrowRight, Star, ShieldCheck, Truck, RotateCcw, Sparkles } from "lucide-react";
import connectDB from "@/lib/db";
import HeroBanner from "@/models/HeroBanner";
import Product from "@/models/Product";
import Category from "@/models/Category";
import SiteSettings from "@/models/SiteSettings";
import ProductCard from "@/components/store/ProductCard";
import NewsletterBanner from "@/components/store/NewsletterBanner";
import { Button } from "@/components/ui/Button";

export const revalidate = 60;

const CATEGORIES = [
  {
    name: "Menswear",
    slug: "MEN",
    image: "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Womenswear",
    slug: "WOMEN",
    image: "https://images.unsplash.com/photo-1483985988635-76728399384a?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Streetwear",
    slug: "STREETWEAR",
    image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Outerwear",
    slug: "OUTERWEAR",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Knitwear",
    slug: "KNITWEAR",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Denim",
    slug: "DENIM",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Footwear",
    slug: "FOOTWEAR",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Accessories",
    slug: "ACCESSORIES",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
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
  let categories = CATEGORIES;
  let cms = null;

  try {
    await connectDB();
    const [bannerDocs, newDocs, trendingDocs, categoryDocs, settingsDoc] = await Promise.all([
      HeroBanner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Product.find({ status: "ACTIVE" }).sort({ createdAt: -1 }).limit(8).lean(),
      Product.find({ status: "ACTIVE", isTrending: true }).limit(4).lean(),
      Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
      SiteSettings.findOne({ key: "default" }).lean(),
    ]);
    banners = bannerDocs;
    newArrivals = serializeProducts(newDocs);
    trending = serializeProducts(trendingDocs);
    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((c) => ({
        name: c.name,
        slug: c.slug,
        image:
          c.image ||
          "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900",
      }));
    }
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
      {/* Modern Split / Full-Bleed Editorial Hero */}
      <section className="relative h-[64vh] min-h-[440px] w-full overflow-hidden bg-[#0F172A] sm:h-[74vh] sm:min-h-[540px]">
        <img
          src={hero.imageUrl}
          alt={hero.title}
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/35 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#A5B4FC]" />
            {cms?.heroEyebrow || "Season 04 Editorial"}
          </span>
          <h1 className="max-w-3xl font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:mt-4 sm:text-base">
            {hero.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href={hero.ctaLink}>
              <Button size="lg" variant="brand" className="rounded-full px-7">
                {hero.ctaText}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/shop?category=STREETWEAR">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-white/35 bg-white/10 px-7 text-white backdrop-blur-md hover:bg-white hover:text-[#0F172A]"
              >
                Explore Streetwear
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Category Pills Strip */}
      <section className="border-b border-[#E7E5E4] bg-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3.5 sm:px-6 lg:justify-center lg:px-8">
          <Link
            href="/shop"
            className="shrink-0 rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4F46E5]"
          >
            All Pieces
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="shrink-0 rounded-full border border-[#E7E5E4] bg-[#FCFCFB] px-4 py-1.5 text-xs font-medium text-[#334155] transition hover:border-[#0F172A] hover:text-[#0F172A]"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-[#E7E5E4] bg-[#FCFCFB]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-medium text-[#334155] sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              <Truck className="h-4 w-4" />
            </span>
            <span>{trustBadges[0]}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-[#334155] sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              <RotateCcw className="h-4 w-4" />
            </span>
            <span>{trustBadges[1]}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-[#334155] sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>{trustBadges[2]}</span>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              {cms?.categoryEyebrow || "Curated Departments"}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {cms?.categoryTitle || "Shop by Category"}
            </h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-[#4F46E5] hover:underline">
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#F5F5F4]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between rounded-xl bg-white/15 px-3.5 py-2 text-white backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4">
                <span className="text-xs font-semibold tracking-wide sm:text-sm">
                  {cat.name}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial Lookbook Bento Grid */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <Link
            href="/shop?category=OUTERWEAR"
            className="group relative block h-[260px] w-full overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#0F172A] sm:h-[340px] md:col-span-7 md:h-[420px]"
          >
            <img
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80"
              alt="Outerwear Lookbook"
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#A5B4FC]">
                Editorial Edit
              </span>
              <h3 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
                Architectural Outerwear
              </h3>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Merino wool overcoats &amp; technical down shells &rarr;
              </p>
            </div>
          </Link>

          <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
            <Link
              href="/shop?category=DENIM"
              className="group relative block h-[160px] w-full overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#0F172A] sm:h-[202px]"
            >
              <img
                src="https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80"
                alt="Japanese Selvedge Denim"
                className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-sm font-semibold sm:text-base">Japanese Selvedge</p>
                <p className="text-xs text-slate-300">Shop Denim &rarr;</p>
              </div>
            </Link>

            <Link
              href="/shop?category=KNITWEAR"
              className="group relative block h-[160px] w-full overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#0F172A] sm:h-[202px]"
            >
              <img
                src="https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80"
                alt="Merino Knitwear"
                className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-sm font-semibold sm:text-base">Fine-Gauge Knitwear</p>
                <p className="text-xs text-slate-300">Shop Sweaters &rarr;</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="border-y border-[#E7E5E4] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                {cms?.newArrivalsEyebrow || "Fresh Off The Loom"}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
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

          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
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
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                {cms?.trendingTitle || "Trending Now"}
              </h2>
            </div>
            <Link href="/shop" className="text-sm font-semibold text-[#4F46E5] hover:underline">
              Explore all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Atelier Craftsmanship Metrics */}
      <section className="border-t border-[#E7E5E4] bg-white py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-[#E7E5E4] bg-[#FCFCFB] p-5">
            <p className="tabular-nums text-2xl font-bold text-[#0F172A] sm:text-3xl">480 GSM</p>
            <p className="mt-1 text-xs font-medium text-[#64748B]">Organic Combed Cotton</p>
          </div>
          <div className="rounded-2xl border border-[#E7E5E4] bg-[#FCFCFB] p-5">
            <p className="tabular-nums text-2xl font-bold text-[#0F172A] sm:text-3xl">100%</p>
            <p className="mt-1 text-xs font-medium text-[#64748B]">Traceable Merino &amp; Denim</p>
          </div>
          <div className="rounded-2xl border border-[#E7E5E4] bg-[#FCFCFB] p-5">
            <p className="tabular-nums text-2xl font-bold text-[#0F172A] sm:text-3xl">14-Day</p>
            <p className="mt-1 text-xs font-medium text-[#64748B]">Effortless Exchanges</p>
          </div>
          <div className="rounded-2xl border border-[#E7E5E4] bg-[#FCFCFB] p-5">
            <p className="tabular-nums text-2xl font-bold text-[#0F172A] sm:text-3xl">24h</p>
            <p className="mt-1 text-xs font-medium text-[#64748B]">Express Dispatch</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#0F172A] py-16 text-white">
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
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div>
                  <div className="mb-4 flex gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">“{t.quote}”</p>
                </div>
                <p className="mt-6 text-xs font-semibold text-slate-400">{t.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VIP Newsletter */}
      <NewsletterBanner />
    </div>
  );
}
