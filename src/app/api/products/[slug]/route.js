import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Review from "@/models/Review";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { slug } = await params;

    const productDoc = await Product.findOne({ slug, status: "ACTIVE" }).lean();
    if (!productDoc) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const [reviewsDocs, relatedDocs] = await Promise.all([
      Review.find({ productId: productDoc._id })
        .populate("userId", "name image")
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      Product.find({
        category: productDoc.category,
        status: "ACTIVE",
        _id: { $ne: productDoc._id },
      })
        .limit(4)
        .select("name slug category price compareAtPrice images isTrending variants")
        .lean(),
    ]);

    const reviews = reviewsDocs.map((r) => ({
      ...r,
      id: r._id.toString(),
      user: r.userId ? { name: r.userId.name, image: r.userId.image } : null,
    }));

    const reviewCount = reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviewCount).toFixed(1))
        : 0;

    const product = {
      ...productDoc,
      id: productDoc._id.toString(),
      variants: (productDoc.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
      reviews,
      reviewCount,
      avgRating,
    };

    const related = relatedDocs.map((p) => ({
      ...p,
      id: p._id.toString(),
      variants: (p.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
    }));

    return NextResponse.json(
      { product, related },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
