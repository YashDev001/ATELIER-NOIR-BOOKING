import mongoose from "mongoose";

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },

    // Brand & Global Chrome
    brandName: { type: String, default: "ATELIER NOIR" },
    announcementText: {
      type: String,
      default: "Free express shipping on orders over ₹1,999 · Use code",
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
    heroEyebrow: { type: String, default: "Season 04 Editorial" },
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
