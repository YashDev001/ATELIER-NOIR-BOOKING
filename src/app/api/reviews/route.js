import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Order from "@/models/Order";
import { authOptions } from "@/lib/auth";
import { requireAuth } from "@/lib/api-helpers";

const rateLimitMap = new Map();

function checkRateLimit(userId) {
  const now = Date.now();
  const last = rateLimitMap.get(userId) || 0;
  if (now - last < 15000) return false;
  rateLimitMap.set(userId, now);
  return true;
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit")) || 10));

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Valid productId is required." }, { status: 400 });
    }

    const pid = new mongoose.Types.ObjectId(productId);
    const filter = { productId: pid, status: "APPROVED" };

    const [reviewsDocs, totalApproved, statsAgg, session] = await Promise.all([
      Review.find(filter)
        .populate("userId", "name image")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
      Review.aggregate([
        { $match: filter },
        { $group: { _id: "$rating", count: { $sum: 1 } } },
      ]),
      getServerSession(authOptions),
    ]);

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalScore = 0;
    for (const row of statsAgg) {
      if (row._id >= 1 && row._id <= 5) {
        distribution[row._id] = row.count;
        totalScore += row._id * row.count;
      }
    }
    const avgRating = totalApproved > 0 ? Number((totalScore / totalApproved).toFixed(1)) : 0;

    let userEligibility = {
      signedIn: false,
      alreadyReviewed: false,
      hasPurchased: false,
      eligibleOrderId: null,
      existingReviewStatus: null,
    };

    if (session?.user?.id && mongoose.Types.ObjectId.isValid(session.user.id)) {
      const uid = new mongoose.Types.ObjectId(session.user.id);
      const [existingReview, matchingOrder] = await Promise.all([
        Review.findOne({ userId: uid, productId: pid }).select("status").lean(),
        Order.findOne({
          userId: uid,
          orderStatus: { $ne: "CANCELLED" },
          "items.productId": pid,
        })
          .sort({ createdAt: -1 })
          .select("_id")
          .lean(),
      ]);

      userEligibility = {
        signedIn: true,
        alreadyReviewed: Boolean(existingReview),
        existingReviewStatus: existingReview?.status || null,
        hasPurchased: Boolean(matchingOrder),
        eligibleOrderId: matchingOrder?._id?.toString() || null,
      };
    }

    const reviews = reviewsDocs.map((r) => ({
      ...JSON.parse(JSON.stringify(r)),
      id: r._id.toString(),
      user: r.userId ? { name: r.userId.name, image: r.userId.image } : null,
    }));

    return NextResponse.json({
      reviews,
      total: totalApproved,
      avgRating,
      distribution,
      page,
      totalPages: Math.max(1, Math.ceil(totalApproved / limit)),
      userEligibility,
    });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    if (!checkRateLimit(session.user.id)) {
      return NextResponse.json(
        { error: "Please wait a few seconds before submitting again." },
        { status: 429 }
      );
    }

    const { productId, orderId, rating, title, comment, images, galleryConsent } =
      await req.json();

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Valid productId is required." }, { status: 400 });
    }
    if (!rating || !comment?.trim()) {
      return NextResponse.json(
        { error: "Rating and review description are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const uid = new mongoose.Types.ObjectId(session.user.id);
    const pid = new mongoose.Types.ObjectId(productId);

    // Prevent duplicate review for the same product by this user
    const existing = await Review.findOne({ userId: uid, productId: pid }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "You have already submitted a review for this product." },
        { status: 409 }
      );
    }

    // Verify order ownership if orderId is passed, or auto-detect eligible order
    let verifiedOrder = null;
    if (orderId) {
      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return NextResponse.json({ error: "Invalid order reference." }, { status: 400 });
      }
      verifiedOrder = await Order.findOne({
        _id: new mongoose.Types.ObjectId(orderId),
        userId: uid,
        orderStatus: { $ne: "CANCELLED" },
        "items.productId": pid,
      })
        .select("_id")
        .lean();

      if (!verifiedOrder) {
        return NextResponse.json(
          { error: "You are not authorized to review using this order reference." },
          { status: 403 }
        );
      }
    } else {
      verifiedOrder = await Order.findOne({
        userId: uid,
        orderStatus: { $ne: "CANCELLED" },
        "items.productId": pid,
      })
        .sort({ createdAt: -1 })
        .select("_id")
        .lean();
    }

    const clampedRating = Math.min(5, Math.max(1, Math.round(Number(rating))));
    const sanitizedImages = Array.isArray(images)
      ? images
          .filter((img) => img && typeof img.url === "string" && img.url.startsWith("http"))
          .slice(0, 5)
          .map((img) => ({
            url: img.url,
            publicId: img.publicId || "",
            altText: img.altText || title || "Customer review image",
          }))
      : [];

    const doc = await Review.create({
      userId: uid,
      productId: pid,
      orderId: verifiedOrder?._id || null,
      rating: clampedRating,
      title: (title || "").trim().slice(0, 140),
      comment: comment.trim().slice(0, 2000),
      images: sanitizedImages,
      isVerifiedPurchase: Boolean(verifiedOrder),
      status: "PENDING",
      galleryConsent: Boolean(galleryConsent),
    });

    return NextResponse.json(
      {
        message: "Thank you. Your review has been submitted and is awaiting moderation.",
        review: {
          ...JSON.parse(JSON.stringify(doc)),
          id: doc._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
