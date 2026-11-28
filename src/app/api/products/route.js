import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req) {
  try {
    await connectDB();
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

    const filter = { status: "ACTIVE" };

    if (category && category !== "ALL") filter.category = category.toUpperCase();
    if (trending === "true") filter.isTrending = true;
    if (featured === "true") filter.isFeatured = true;

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (size || color) {
      filter.variants = {
        $elemMatch: {
          ...(size ? { size } : {}),
          ...(color ? { colorName: { $regex: color, $options: "i" } } : {}),
          stock: { $gt: 0 },
        },
      };
    }

    let sortObj = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    if (sort === "price_desc") sortObj = { price: -1 };

    const docs = await Product.find(filter)
      .sort(sortObj)
      .select("name slug category price compareAtPrice images isTrending variants")
      .lean();

    const products = docs.map((p) => ({
      ...p,
      id: p._id.toString(),
      variants: (p.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
    }));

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
