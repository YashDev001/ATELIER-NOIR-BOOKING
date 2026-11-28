import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import WishlistItem from "@/models/WishlistItem";
import { requireAuth } from "@/lib/api-helpers";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await WishlistItem.find({ userId: session.user.id })
    .populate("productId")
    .sort({ createdAt: -1 })
    .lean();

  const items = docs
    .filter((w) => w.productId)
    .map((w) => ({
      id: w._id.toString(),
      product: {
        ...w.productId,
        id: w.productId._id.toString(),
        variants: (w.productId.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
      },
    }));

  return NextResponse.json({ items });
}

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { productId } = await req.json();
  if (!productId) {
    return NextResponse.json({ error: "productId is required." }, { status: 400 });
  }

  await connectDB();
  const existing = await WishlistItem.findOne({ userId: session.user.id, productId });
  if (existing) {
    await WishlistItem.deleteOne({ _id: existing._id });
    return NextResponse.json({ saved: false });
  }

  await WishlistItem.create({ userId: session.user.id, productId });
  return NextResponse.json({ saved: true }, { status: 201 });
}
