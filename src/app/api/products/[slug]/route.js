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

    const approvedFilter = { productId: productDoc._id, status: "APPROVED" };

    const [reviewsDocs, statsAgg, relatedDocs] = await Promise.all([
      Review.find(approvedFilter)
        .populate("userId", "name image")
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      Review.aggregate([
        { $match: approvedFilter },
        { $group: { _id: "$rating", count: { $sum: 1 } } },
      ]),
      Product.find({
        category: productDoc.category,
        status: "ACTIVE",
        _id: { $ne: productDoc._id },
      })
        .limit(4)
        .select("name slug category price compareAtPrice images isTrending variants")
        .lean(),
    ]);

    const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalScore = 0;
    let totalCount = 0;
    for (const row of statsAgg) {
      if (row._id >= 1 && row._id <= 5) {
        ratingDistribution[row._id] = row.count;
        totalScore += row._id * row.count;
        totalCount += row.count;
      }
    }

    const reviews = reviewsDocs.map((r) => ({
      ...JSON.parse(JSON.stringify(r)),
      id: r._id.toString(),
      user: r.userId ? { name: r.userId.name, image: r.userId.image } : null,
    }));

    const avgRating = totalCount > 0 ? Number((totalScore / totalCount).toFixed(1)) : 0;

    const product = {
      ...JSON.parse(JSON.stringify(productDoc)),
      id: productDoc._id.toString(),
      variants: (productDoc.variants || []).map((v) => ({
        ...JSON.parse(JSON.stringify(v)),
        id: v._id.toString(),
      })),
      reviews,
      reviewCount: totalCount,
      avgRating,
      ratingDistribution,
    };

    const related = relatedDocs.map((p) => ({
      ...JSON.parse(JSON.stringify(p)),
      id: p._id.toString(),
      variants: (p.variants || []).map((v) => ({
        ...JSON.parse(JSON.stringify(v)),
        id: v._id.toString(),
      })),
    }));

    return NextResponse.json(
      { product, related },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } }
    );
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
