const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ATELIER NOIR database...");

  // 1. Admin & Demo Customer Users
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const customerPassword = await bcrypt.hash("Customer@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@store.com" },
    update: { role: "ADMIN", password: adminPassword },
    create: {
      name: "Atelier Admin",
      email: "admin@store.com",
      password: adminPassword,
      role: "ADMIN",
      phone: "+91 98765 43210",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@store.com" },
    update: {},
    create: {
      name: "Aarav Mehta",
      email: "customer@store.com",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "+91 91234 56789",
      addresses: {
        create: {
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
      },
    },
  });

  // 2. Sample Coupons
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minCartValue: 999,
      maxUsage: 500,
      isActive: true,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FLAT500" },
    update: {},
    create: {
      code: "FLAT500",
      discountType: "FLAT",
      discountValue: 500,
      minCartValue: 2999,
      maxUsage: 200,
      isActive: true,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
  });

  // 3. Hero Banners
  const existingBanners = await prisma.heroBanner.count();
  if (existingBanners === 0) {
    await prisma.heroBanner.createMany({
      data: [
        {
          title: "AUTUMN / WINTER ARCHIVE",
          subtitle: "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
          ctaText: "Shop Collection",
          ctaLink: "/shop",
          imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
          isActive: true,
          sortOrder: 1,
        },
        {
          title: "MONOCHROME STREETWEAR",
          subtitle: "Boxy oversized cuts designed for effortless urban layering.",
          ctaText: "Explore Streetwear",
          ctaLink: "/shop?category=STREETWEAR",
          imageUrl: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=80",
          isActive: true,
          sortOrder: 2,
        },
      ],
    });
  }

  // 4. Sample Clothing Products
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
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "S", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-S", stock: 14 },
        { size: "M", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-M", stock: 20 },
        { size: "L", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-L", stock: 12 },
        { size: "XL", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-HOD-BLK-XL", stock: 4 },
        { size: "M", colorName: "Stone Grey", colorHex: "#8C8C88", sku: "AN-HOD-GRY-M", stock: 9 },
        { size: "L", colorName: "Stone Grey", colorHex: "#8C8C88", sku: "AN-HOD-GRY-L", stock: 7 },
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
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "M", colorName: "Camel", colorHex: "#C19A6B", sku: "AN-COT-CML-M", stock: 8 },
        { size: "L", colorName: "Camel", colorHex: "#C19A6B", sku: "AN-COT-CML-L", stock: 6 },
        { size: "XL", colorName: "Charcoal", colorHex: "#2F2F2F", sku: "AN-COT-CHR-XL", stock: 3 },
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
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "XS", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-XS", stock: 7 },
        { size: "S", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-S", stock: 12 },
        { size: "M", colorName: "Ivory", colorHex: "#F4F1EA", sku: "AN-DRS-IVR-M", stock: 10 },
        { size: "L", colorName: "Noir", colorHex: "#141414", sku: "AN-DRS-NOR-L", stock: 5 },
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
      isTrending: false,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "XS", colorName: "Espresso", colorHex: "#3C2A21", sku: "AN-TRS-ESP-XS", stock: 8 },
        { size: "S", colorName: "Espresso", colorHex: "#3C2A21", sku: "AN-TRS-ESP-S", stock: 15 },
        { size: "M", colorName: "Espresso", colorHex: "#3C2A21", sku: "AN-TRS-ESP-M", stock: 11 },
        { size: "L", colorName: "Slate", colorHex: "#4A5568", sku: "AN-TRS-SLT-L", stock: 9 },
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
      isTrending: true,
      isFeatured: false,
      images: [
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "S", colorName: "Olive Drab", colorHex: "#4B5320", sku: "AN-CRG-OLV-S", stock: 10 },
        { size: "M", colorName: "Olive Drab", colorHex: "#4B5320", sku: "AN-CRG-OLV-M", stock: 14 },
        { size: "L", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-CRG-BLK-L", stock: 8 },
        { size: "XXL", colorName: "Obsidian Black", colorHex: "#111111", sku: "AN-CRG-BLK-XXL", stock: 2 },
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
      isTrending: false,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "S", colorName: "Optic White", colorHex: "#FAFAFA", sku: "AN-SHT-WHT-S", stock: 16 },
        { size: "M", colorName: "Optic White", colorHex: "#FAFAFA", sku: "AN-SHT-WHT-M", stock: 22 },
        { size: "L", colorName: "Optic White", colorHex: "#FAFAFA", sku: "AN-SHT-WHT-L", stock: 14 },
        { size: "M", colorName: "Midnight", colorHex: "#1A202C", sku: "AN-SHT-MDN-M", stock: 11 },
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
      isTrending: true,
      isFeatured: true,
      images: [
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "M", colorName: "Noir", colorHex: "#111111", sku: "AN-BAG-NOR-OS", stock: 12 },
        { size: "M", colorName: "Cognac", colorHex: "#8B4513", sku: "AN-BAG-COG-OS", stock: 5 },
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
      isTrending: false,
      isFeatured: false,
      images: [
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80",
      ],
      variants: [
        { size: "M", colorName: "Tortoise", colorHex: "#5C3A21", sku: "AN-SUN-TRT-OS", stock: 18 },
        { size: "M", colorName: "Jet Black", colorHex: "#0D0D0D", sku: "AN-SUN-BLK-OS", stock: 15 },
      ],
    },
  ];

  for (const item of products) {
    const { variants, ...productData } = item;
    await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {},
      create: {
        ...productData,
        variants: {
          create: variants,
        },
      },
    });
  }

  // 5. Sample Review
  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: customer.id,
          productId: firstProduct.id,
        },
      },
      update: {},
      create: {
        userId: customer.id,
        productId: firstProduct.id,
        rating: 5,
        title: "Exceptional fabric weight and drape",
        comment:
          "The 480 GSM cotton feels substantial and structured without being stiff. Easily my favorite piece this season.",
      },
    });
  }

  console.log("Seed complete. Admin: admin@store.com / Admin@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
