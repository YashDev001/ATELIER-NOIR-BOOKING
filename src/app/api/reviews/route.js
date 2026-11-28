import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import { requireAuth } from "@/lib/api-helpers";

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { productId, rating, title, comment } = await req.json();
    if (!productId || !rating || !comment) {
      return NextResponse.json(
        { error: "Product, rating, and comment are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const clampedRating = Math.min(5, Math.max(1, Number(rating)));

    const doc = await Review.findOneAndUpdate(
      { userId: session.user.id, productId },
      { rating: clampedRating, title: title || "", comment },
      { upsert: true, new: true }
    )
      .populate("userId", "name image")
      .lean();

    return NextResponse.json(
      {
        review: {
          ...doc,
          id: doc._id.toString(),
          user: doc.userId ? { name: doc.userId.name, image: doc.userId.image } : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
