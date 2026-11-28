import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const size = searchParams.get("size");
    const color = searchParams.get("color");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const trending = searchParams.get("trending");
    const featured = searchParams.get("featured");

    const where = {
      status: "ACTIVE",
    };

    if (category && category !== "ALL") {
      where.category = category.toUpperCase();
    }

    if (trending === "true") where.isTrending = true;
    if (featured === "true") where.isFeatured = true;

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (size || color) {
      where.variants = {
        some: {
          ...(size ? { size } : {}),
          ...(color ? { colorName: { contains: color, mode: "insensitive" } } : {}),
          stock: { gt: 0 },
        },
      };
    }

    let orderBy = { createdAt: "desc" };
    if (sort === "price_asc") orderBy = { price: "asc" };
    if (sort === "price_desc") orderBy = { price: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        price: true,
        compareAtPrice: true,
        images: true,
        isTrending: true,
        variants: {
          select: {
            id: true,
            size: true,
            colorName: true,
            colorHex: true,
            stock: true,
          },
        },
      },
    });

    return NextResponse.json(
      { products },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}
