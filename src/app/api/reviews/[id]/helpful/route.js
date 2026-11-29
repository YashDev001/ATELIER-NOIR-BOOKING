import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import { requireAuth } from "@/lib/api-helpers";

export async function POST(req, { params }) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
    }

    const review = await Review.findById(id);
    if (!review || review.status !== "APPROVED") {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const uid = session.user.id;
    const alreadyHelpful = (review.helpfulUsers || []).some((u) => u.toString() === uid);

    if (alreadyHelpful) {
      review.helpfulUsers = review.helpfulUsers.filter((u) => u.toString() !== uid);
    } else {
      review.helpfulUsers.push(new mongoose.Types.ObjectId(uid));
    }
    review.helpfulCount = review.helpfulUsers.length;
    await review.save();

    return NextResponse.json({
      helpfulCount: review.helpfulCount,
      isHelpful: !alreadyHelpful,
    });
  } catch (error) {
    console.error("POST /api/reviews/[id]/helpful error:", error);
    return NextResponse.json({ error: "Failed to update helpful status." }, { status: 500 });
  }
}
