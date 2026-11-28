const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Load .env manually if MONGODB_URI is not already in env
if (!process.env.MONGODB_URI) {
  const envPath = path.join(__dirname, ".env");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) {
        process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB. Seeding ATELIER NOIR...");

  const db = mongoose.connection.db;

  // 1. Users
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const customerPassword = await bcrypt.hash("Customer@123", 12);

  await db.collection("users").updateOne(
    { email: "admin@store.com" },
    {
      $set: {
        name: "Atelier Admin",
        email: "admin@store.com",
        password: adminPassword,
        role: "ADMIN",
        phone: "+91 98765 43210",
        updatedAt: new Date(),
      },
      $setOnInsert: { addresses: [], createdAt: new Date() },
    },
    { upsert: true }
  );

  await db.collection("users").updateOne(
    { email: "customer@store.com" },
    {
      $setOnInsert: {
        name: "Aarav Mehta",
        email: "customer@store.com",
        password: customerPassword,
        role: "CUSTOMER",
        phone: "+91 91234 56789",
        addresses: [
          {
            _id: new mongoose.Types.ObjectId(),
            fullName: "Aarav Mehta",
            phone: "+91 91234 56789",
            line1: "402, Sea Breeze Apartments, Bandra West",
            line2: "Near Pali Hill",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400050",
            country: "India",
            isDefault: true,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 2. Coupons
  await db.collection("coupons").updateOne(
    { code: "WELCOME10" },
    {
      $setOnInsert: {
        code: "WELCOME10",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minCartValue: 999,
        maxUsage: 500,
        usedCount: 0,
        isActive: true,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  await db.collection("coupons").updateOne(
    { code: "FLAT500" },
    {
      $setOnInsert: {
        code: "FLAT500",
        discountType: "FLAT",
        discountValue: 500,
        minCartValue: 2999,
        maxUsage: 200,
        usedCount: 0,
        isActive: true,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 3. SiteSettings (CMS & Email Defaults)
  await db.collection("sitesettings").updateOne(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        brandName: "ATELIER NOIR",
        announcementText: "Free express shipping on orders over ₹1,999 · Use code",
        announcementCode: "WELCOME10",
        footerAbout:
          "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes.",
        copyrightText: "ATELIER NOIR. ALL RIGHTS RESERVED.",
        heroEyebrow: "Season 04 Editorial",
        trustBadges: [
          "Free express delivery on orders above ₹1,999",
          "14-day hassle-free returns & size exchanges",
          "Secure UPI, Cards, Netbanking & Cash on Delivery",
        ],
        categoryEyebrow: "Curated Departments",
        categoryTitle: "Shop by Category",
        newArrivalsEyebrow: "Fresh Off The Loom",
        newArrivalsTitle: "New Arrivals",
        trendingEyebrow: "Most Coveted Pieces",
        trendingTitle: "Trending Now",
        testimonialsEyebrow: "Client Voices",
        testimonialsTitle: "Worn by the Discerning",
        testimonials: [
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
        smtpHost: "smtp.gmail.com",
        smtpPort: "587",
        smtpUser: "",
        smtpPass: "",
        smtpFrom: "ATELIER NOIR <noreply@ateliernoir.com>",
        welcomeEmailSubject: "Welcome to ATELIER NOIR",
        welcomeEmailBody:
          "Thank you for joining ATELIER NOIR. Your account is now active, giving you early access to seasonal archives, saved wishlists, and effortless order tracking.",
        orderConfirmSubject: "Order Confirmed",
        orderShippedSubject: "Your Order Has Shipped",
        orderDeliveredSubject: "Order Delivered",
        returnStatusSubject: "Return / Refund Update",
        emailFooterText: "Thank you for choosing ATELIER NOIR.",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 4. Hero Banners
  const bannerCount = await db.collection("herobanners").countDocuments();
  if (bannerCount === 0) {
    await db.collection("herobanners").insertMany([
      {
        title: "AUTUMN / WINTER ARCHIVE",
        subtitle: "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
        ctaText: "Shop Collection",
        ctaLink: "/shop",
        imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
      },
      {
        title: "MONOCHROME STREETWEAR",
        subtitle: "Boxy oversized cuts designed for effortless urban layering.",
        ctaText: "Explore Streetwear",
        ctaLink: "/shop?category=STREETWEAR",
        imageUrl: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=80",
        isActive: true,
        sortOrder: 2,
        createdAt: new Date(),
      },
    ]);
  }

  // 5. Products
  const products = [
    {
      name: "Heavyweight Boxy Atelier Hoodie",
      slug: "heavyweight-boxy-atelier-hoodie",
      description:
        "Cut from 480 GSM brushed French terry cotton with dropped shoulders, double-lined hood, and minimal tonal embroidery.",
      fabric: "100% Organic Combed Cotton (480 GSM)",
      careInstructions: "Machine wash cold inside out. Do not tumble dry. Iron on low heat.",
      category: "STREETWEAR",
      price: 3499,
      compareAtPrice: 4499,
      status: "ACTIVE",
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "S", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-S", stock: 14 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-M", stock: 20 },
        { _id: new mongoose.Types.ObjectId(), size: "L", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-L", stock: 12 },
        { _id: new mongoose.Types.ObjectId(), size: "XL", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-XL", stock: 4 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Stone Grey", colorHex: "#8C8C88", sku: "AN-HOD-GRY-M", stock: 9 },
      ],
    },
    {
      name: "Tailored Double-Breasted Wool Coat",
      slug: "tailored-double-breasted-wool-coat",
      description:
        "Structured longline overcoat with sharp peak lapels, horn buttons, and satin viscose lining for effortless winter layering.",
      fabric: "80% Merino Wool, 20% Recycled Polyamide",
      careInstructions: "Dry clean only. Steam lightly to remove creases.",
      category: "MEN",
      price: 8999,
      compareAtPrice: 11499,
      status: "ACTIVE",
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Camel", colorHex: "#C19A6B", sku: "AN-COT-CML-M", stock: 8 },
        { _id: new mongoose.Types.ObjectId(), size: "L", colorName: "Camel", colorHex: "#C19A6B", sku: "AN-COT-CML-L", stock: 6 },
        { _id: new mongoose.Types.ObjectId(), size: "XL", colorName: "Charcoal", colorHex: "#2F2F2F", sku: "AN-COT-CHR-XL", stock: 3 },
      ],
    },
    {
      name: "Silk-Blend Draped Trench Dress",
      slug: "silk-blend-draped-trench-dress",
      description:
        "Fluid midi silhouette combining trench tailoring with a belted waist and understated matte sheen.",
      fabric: "65% Tencel Lyocell, 35% Mulberry Silk",
      careInstructions: "Hand wash cold or dry clean. Hang dry in shade.",
      category: "WOMEN",
      price: 5999,
      compareAtPrice: 7499,
      status: "ACTIVE",
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "XS", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-XS", stock: 7 },
        { _id: new mongoose.Types.ObjectId(), size: "S", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-S", stock: 12 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-M", stock: 10 },
      ],
    },
    {
      name: "Pleated Wide-Leg Trouser",
      slug: "pleated-wide-leg-trouser",
      description:
        "High-waisted relaxed trousers with deep front pleats, concealed hook-and-bar closure, and crisp drape.",
      fabric: "70% Viscose, 26% Linen, 4% Elastane",
      careInstructions: "Gentle cold wash or dry clean. Warm iron.",
      category: "WOMEN",
      price: 3299,
      compareAtPrice: 3999,
      status: "ACTIVE",
      isTrending: false,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "S", colorName: "Espresso", colorHex: "#3C2A21", sku: "AN-TRS-ESP-S", stock: 15 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Espresso", colorHex: "#3C2A21", sku: "AN-TRS-ESP-M", stock: 11 },
      ],
    },
    {
      name: "Distressed Raw-Hem Cargo Pant",
      slug: "distressed-raw-hem-cargo-pant",
      description:
        "Utility-inspired multi-pocket cargo trousers in enzyme-washed ripstop cotton with articulated knees.",
      fabric: "100% Cotton Ripstop (320 GSM)",
      careInstructions: "Machine wash cold separately. Line dry.",
      category: "STREETWEAR",
      price: 3799,
      compareAtPrice: 4699,
      status: "ACTIVE",
      isTrending: true,
      isFeatured: false,
      images: [
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "S", colorName: "Olive Drab", colorHex: "#4B5320", sku: "AN-CRG-OLV-S", stock: 10 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Olive Drab", colorHex: "#4B5320", sku: "AN-CRG-OLV-M", stock: 14 },
        { _id: new mongoose.Types.ObjectId(), size: "L", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-CRG-BLK-L", stock: 8 },
      ],
    },
    {
      name: "Relaxed Poplin Architectural Shirt",
      slug: "relaxed-poplin-architectural-shirt",
      description:
        "Crisp Japanese poplin button-down featuring a concealed placket, gusseted side seams, and elongated cuffs.",
      fabric: "100% Supima Cotton Poplin",
      careInstructions: "Machine wash cold gentle. Hang dry and steam.",
      category: "MEN",
      price: 2799,
      compareAtPrice: 3499,
      status: "ACTIVE",
      isTrending: false,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "S", colorName: "Optic White", colorHex: "#FAFAFA", sku: "AN-SHT-WHT-S", stock: 16 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Optic White", colorHex: "#FAFAFA", sku: "AN-SHT-WHT-M", stock: 22 },
      ],
    },
    {
      name: "Full-Grain Leather Crossbody Bag",
      slug: "full-grain-leather-crossbody-bag",
      description:
        "Minimalist structured crossbody crafted from vegetable-tanned Italian leather with brushed gunmetal hardware.",
      fabric: "100% Full-Grain Calfskin Leather",
      careInstructions: "Wipe with dry soft cloth. Condition leather every 6 months.",
      category: "ACCESSORIES",
      price: 4999,
      compareAtPrice: 6299,
      status: "ACTIVE",
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Noir", colorHex: "#111111", sku: "AN-BAG-NOR-OS", stock: 12 },
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Cognac", colorHex: "#8B4513", sku: "AN-BAG-COG-OS", stock: 5 },
      ],
    },
    {
      name: "Sculpted Acetate Sunglasses",
      slug: "sculpted-acetate-sunglasses",
      description:
        "Hand-finished Mazzucchelli acetate frames with 100% UV400 polarized Carl Zeiss lenses.",
      fabric: "Bio-Acetate Frame, Polarized Nylon Lenses",
      careInstructions: "Clean with provided microfiber cloth only.",
      category: "ACCESSORIES",
      price: 2499,
      compareAtPrice: 2999,
      status: "ACTIVE",
      isTrending: false,
      isFeatured: false,
      images: [
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { _id: new mongoose.Types.ObjectId(), size: "M", colorName: "Tortoise", colorHex: "#5C3A21", sku: "AN-SUN-TRT-OS", stock: 18 },
      ],
    },
  ];

  for (const item of products) {
    await db.collection("products").updateOne(
      { slug: item.slug },
      { $setOnInsert: { ...item, createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true }
    );
  }

  console.log("MongoDB seed complete! Admin: admin@store.com / Admin@123");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
