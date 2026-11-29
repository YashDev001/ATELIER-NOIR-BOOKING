import mongoose from "mongoose";

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },

    // Brand & Global Chrome
    brandName: { type: String, default: "ATELIER NOIR" },
    brandLogoUrl: { type: String, default: "" },
    brandTagline: { type: String, default: "Redefining Modern Luxury." },
    contactEmail: { type: String, default: "concierge@ateliernoir.com" },
    contactPhone: { type: String, default: "+91 22 4000 8899" },
    contactAddress: { type: String, default: "Kala Ghoda, Fort, Mumbai 400001" },
    instagramUrl: { type: String, default: "" },
    announcementText: {
      type: String,
      default: "Complimentary express shipping over ₹1,999 · Code",
    },
    announcementCode: { type: String, default: "WELCOME10" },
    footerAbout: {
      type: String,
      default:
        "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes.",
    },
    copyrightText: {
      type: String,
      default: "ATELIER NOIR. ALL RIGHTS RESERVED.",
    },

    // Homepage CMS
    heroEyebrow: { type: String, default: "Redefining Modern Luxury · Season 04" },
    heroTitle: { type: String, default: "AUTUMN / WINTER ARCHIVE" },
    heroSubtitle: {
      type: String,
      default:
        "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
    },
    heroImageUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
    },
    heroCtaText: { type: String, default: "Explore Collection" },
    heroCtaLink: { type: String, default: "/shop" },
    heroSecondaryCtaText: { type: String, default: "View Outerwear" },
    heroSecondaryCtaLink: { type: String, default: "/shop?category=OUTERWEAR" },

    showCategories: { type: Boolean, default: true },
    showLookbook: { type: Boolean, default: true },
    showNewArrivals: { type: Boolean, default: true },
    showTrending: { type: Boolean, default: true },
    showMetrics: { type: Boolean, default: true },
    showTestimonials: { type: Boolean, default: true },
    showNewsletter: { type: Boolean, default: true },

    lookbookCards: {
      type: [
        {
          eyebrow: { type: String, default: "" },
          title: { type: String, default: "" },
          subtitle: { type: String, default: "" },
          link: { type: String, default: "/shop" },
          imageUrl: { type: String, default: "" },
        },
      ],
      default: [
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
      ],
    },

    metrics: {
      type: [
        {
          value: { type: String, default: "" },
          label: { type: String, default: "" },
        },
      ],
      default: [
        { value: "480 GSM", label: "Organic Combed Cotton" },
        { value: "100%", label: "Traceable Merino & Denim" },
        { value: "14-Day", label: "Effortless Exchanges" },
        { value: "24h", label: "Express Dispatch" },
      ],
    },

    newsletterEyebrow: { type: String, default: "Private Client Dispatch" },
    newsletterTitle: { type: String, default: "Early Access to Seasonal Archives" },
    newsletterSubtitle: {
      type: String,
      default:
        "Receive 48-hour priority invitations to limited-run drops, lookbook monographs, and private atelier privileges.",
    },

    authLoginImageUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85",
    },
    authRegisterImageUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",
    },
    trustBadges: {
      type: [String],
      default: [
        "Free express delivery on orders above ₹1,999",
        "14-day hassle-free returns & size exchanges",
        "Secure UPI, Cards, Netbanking & Cash on Delivery",
      ],
    },
    categoryEyebrow: { type: String, default: "Curated Departments" },
    categoryTitle: { type: String, default: "Shop by Category" },
    newArrivalsEyebrow: { type: String, default: "Fresh Off The Loom" },
    newArrivalsTitle: { type: String, default: "New Arrivals" },
    trendingEyebrow: { type: String, default: "Most Coveted Pieces" },
    trendingTitle: { type: String, default: "Trending Now" },
    testimonialsEyebrow: { type: String, default: "Client Voices" },
    testimonialsTitle: { type: String, default: "Worn by the Discerning" },
    testimonials: {
      type: [
        {
          quote: { type: String, required: true },
          author: { type: String, required: true },
        },
      ],
      default: [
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
      ],
    },

    // Email / SMTP Settings (Managed from Admin)
    smtpHost: { type: String, default: "" },
    smtpPort: { type: String, default: "587" },
    smtpUser: { type: String, default: "" },
    smtpPass: { type: String, default: "" },
    smtpFrom: { type: String, default: "ATELIER NOIR <noreply@ateliernoir.com>" },
    adminNotificationEmail: { type: String, default: "" },
    welcomeEmailSubject: { type: String, default: "Welcome to ATELIER NOIR" },
    welcomeEmailBody: {
      type: String,
      default:
        "Thank you for joining ATELIER NOIR. Your account is now active, giving you early access to seasonal archives, saved wishlists, and effortless order tracking.",
    },
    orderConfirmSubject: { type: String, default: "Order Confirmed" },
    orderShippedSubject: { type: String, default: "Your Order Has Shipped" },
    orderDeliveredSubject: { type: String, default: "Order Delivered" },
    returnStatusSubject: { type: String, default: "Return / Refund Update" },
    emailFooterText: {
      type: String,
      default: "Thank you for choosing ATELIER NOIR.",
    },

    // Gallery & Reviews Config
    galleryTitle: { type: String, default: "The Atelier Lookbook" },
    gallerySubtitle: {
      type: String,
      default:
        "Editorial monographs, seasonal campaigns, and silhouettes worn by our private clientele.",
    },
    allowReviewImagesInGallery: { type: Boolean, default: false },
    maxReviewImageSizeMb: { type: Number, default: 5 },
  },
  { timestamps: true }
);

SiteSettingsSchema.set("toJSON", {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", SiteSettingsSchema);
