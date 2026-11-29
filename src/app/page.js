import Link from "next/link";
import { ArrowRight, Star, ShieldCheck, Truck, RotateCcw } from "lucide-react";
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
    name: "Outerwear",
    slug: "OUTERWEAR",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Knitwear",
    slug: "KNITWEAR",
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Denim",
    slug: "DENIM",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Footwear",
    slug: "FOOTWEAR",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Accessories",
    slug: "ACCESSORIES",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  },
];

const DEFAULT_LOOKBOOK = [
  {
    eyebrow: "Editorial Monograph",
    title: "Architectural Outerwear",
    subtitle: "Merino wool overcoats & structured silhouettes",
    link: "/shop?category=OUTERWEAR",
    imageUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    eyebrow: "",
    title: "Japanese Selvedge",
    subtitle: "Shop Denim",
    link: "/shop?category=DENIM",
    imageUrl:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
  },
  {
    eyebrow: "",
    title: "Fine-Gauge Knitwear",
    subtitle: "Shop Sweaters",
    link: "/shop?category=KNITWEAR",
    imageUrl:
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
  },
];

const DEFAULT_METRICS = [
  { value: "480 GSM", label: "Organic Combed Cotton" },
  { value: "100%", label: "Traceable Merino & Denim" },
  { value: "14-Day", label: "Effortless Exchanges" },
  { value: "24h", label: "Express Dispatch" },
];

function serializeProducts(docs) {
  return docs.map((p) => {
    const plain = JSON.parse(JSON.stringify(p));
    return {
      ...plain,
      id: p._id.toString(),
      variants: (plain.variants || []).map((v) => ({
        ...v,
        id: v._id?.toString?.() || v.id,
      })),
    };
  });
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
    cms = settingsDoc ? JSON.parse(JSON.stringify(settingsDoc)) : null;
  } catch {
    // Graceful fallback if MongoDB isn't connected yet
  }

  const hero = banners[0] || {
    title: cms?.heroTitle || "AUTUMN / WINTER ARCHIVE",
    subtitle:
      cms?.heroSubtitle ||
      "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
    ctaText: cms?.heroCtaText || "Explore Collection",
    ctaLink: cms?.heroCtaLink || "/shop",
    imageUrl:
      cms?.heroImageUrl ||
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
  };

  const lookbookCards =
    cms?.lookbookCards?.length === 3 ? cms.lookbookCards : DEFAULT_LOOKBOOK;
  const metrics = cms?.metrics?.length === 4 ? cms.metrics : DEFAULT_METRICS;

  const trustBadges = cms?.trustBadges?.length
    ? cms.trustBadges
    : [
        "Complimentary express delivery over ₹1,999",
        "14-day returns & complimentary size exchanges",
        "Encrypted UPI, Cards, Netbanking & COD",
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
    <div className="flex flex-col bg-[#F5F1E9]">
      {/* Editorial Campaign Hero */}
      <section className="relative h-[68vh] min-h-[480px] w-full overflow-hidden bg-[#111111] sm:h-[78vh] sm:min-h-[580px]">
        <img
          src={hero.imageUrl}
          alt={hero.title}
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/35 to-[#111111]/15" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5E1DA]">
            {cms?.heroEyebrow || "Redefining Modern Luxury · Season 04"}
          </p>
          <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#E5E1DA]/90 sm:text-base">
            {hero.subtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <Link href={hero.ctaLink || "/shop"}>
              <Button size="lg" className="bg-[#F5F1E9] text-[#111111] hover:bg-white">
                {hero.ctaText || "Explore Collection"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href={cms?.heroSecondaryCtaLink || "/shop?category=OUTERWEAR"}>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:border-white hover:bg-white/10"
              >
                {cms?.heroSecondaryCtaText || "View Outerwear"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Category Bar */}
      <section className="border-b border-[#E5E1DA] bg-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-4 py-3.5 sm:px-6 lg:justify-center lg:px-8">
          <Link
            href="/shop"
            className="shrink-0 rounded-sm bg-[#111111] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition hover:bg-[#292929]"
          >
            All Pieces
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="shrink-0 rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]/40 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717] transition hover:border-[#111111] hover:bg-white"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Atelier Standards Strip */}
      <section className="border-b border-[#E5E1DA] bg-[#F5F1E9]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs text-[#171717]">
            <Truck className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.6} />
            <span>{trustBadges[0]}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#171717]">
            <RotateCcw className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.6} />
            <span>{trustBadges[1]}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#171717]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={1.6} />
            <span>{trustBadges[2]}</span>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      {cms?.showCategories !== false && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 flex items-end justify-between border-b border-[#E5E1DA] pb-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                {cms?.categoryEyebrow || "Featured Collections"}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#111111] sm:text-4xl">
                {cms?.categoryTitle || "Curated Departments"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#111111] underline-offset-4 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#EAE5DC]"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between border-t border-white/25 pt-3 text-white">
                  <span className="font-display text-lg font-medium tracking-wide sm:text-xl">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Promotional Editorial Banners */}
      {cms?.showLookbook !== false && (
        <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <Link
              href={lookbookCards[0]?.link || "/shop"}
              className="group relative block h-[280px] w-full overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#111111] sm:h-[360px] md:col-span-7 md:h-[440px]"
            >
              <img
                src={lookbookCards[0]?.imageUrl || DEFAULT_LOOKBOOK[0].imageUrl}
                alt={lookbookCards[0]?.title || "Editorial Lookbook"}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#111111]/20 to-transparent" />
              <div className="absolute bottom-7 left-7 right-7 text-white">
                {lookbookCards[0]?.eyebrow && (
                  <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#E5E1DA]">
                    {lookbookCards[0].eyebrow}
                  </span>
                )}
                <h3 className="mt-1.5 font-display text-3xl font-semibold sm:text-4xl">
                  {lookbookCards[0]?.title}
                </h3>
                {lookbookCards[0]?.subtitle && (
                  <p className="mt-1.5 text-xs text-[#E5E1DA]/85 sm:text-sm">
                    {lookbookCards[0].subtitle} &rarr;
                  </p>
                )}
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-5 md:col-span-5 md:grid-cols-1">
              {[lookbookCards[1], lookbookCards[2]].map((card, i) => (
                <Link
                  key={i}
                  href={card?.link || "/shop"}
                  className="group relative block h-[170px] w-full overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#111111] sm:h-[210px]"
                >
                  <img
                    src={card?.imageUrl || DEFAULT_LOOKBOOK[i + 1].imageUrl}
                    alt={card?.title || "Lookbook"}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <p className="font-display text-xl font-medium sm:text-2xl">
                      {card?.title}
                    </p>
                    {card?.subtitle && (
                      <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#E5E1DA]">
                        {card.subtitle} &rarr;
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {cms?.showNewArrivals !== false && (
        <section className="border-y border-[#E5E1DA] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between border-b border-[#E5E1DA] pb-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                  {cms?.newArrivalsEyebrow || "Fresh Off The Loom"}
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#111111] sm:text-4xl">
                  {cms?.newArrivalsTitle || "New Arrivals"}
                </h2>
              </div>
              <Link
                href="/shop?sort=newest"
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#111111] underline-offset-4 hover:underline"
              >
                Shop New &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Products */}
      {cms?.showTrending !== false && trending.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 flex items-end justify-between border-b border-[#E5E1DA] pb-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                {cms?.trendingEyebrow || "Most Coveted Pieces"}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#111111] sm:text-4xl">
                {cms?.trendingTitle || "Trending Silhouettes"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#111111] underline-offset-4 hover:underline"
            >
              Explore All &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Atelier Craftsmanship Metrics */}
      {cms?.showMetrics !== false && (
        <section className="border-t border-[#E5E1DA] bg-white py-14">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
            {metrics.map((m, idx) => (
              <div key={idx} className="border border-[#E5E1DA] bg-[#F5F1E9]/40 p-6">
                <p className="tabular-nums font-display text-3xl font-semibold text-[#111111]">
                  {m.value}
                </p>
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-[#777777]">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Client Voices */}
      {cms?.showTestimonials !== false && (
        <section className="bg-[#111111] py-20 text-[#F5F1E9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#E5E1DA]/70">
                {cms?.testimonialsEyebrow || "Client Voices"}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
                {cms?.testimonialsTitle || "Worn by the Discerning"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between border border-white/15 bg-[#1B1B1B] p-7"
                >
                  <div>
                    <div className="mb-5 flex gap-1 text-[#E5E1DA]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="font-display text-lg leading-relaxed text-[#F5F1E9]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E5E1DA]/65">
                    {t.author}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* VIP Newsletter */}
      {cms?.showNewsletter !== false && <NewsletterBanner cms={cms} />}
    </div>
  );
}
