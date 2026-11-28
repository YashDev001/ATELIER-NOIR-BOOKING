import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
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

    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId,
        },
      },
      update: {
        rating: Math.min(5, Math.max(1, Number(rating))),
        title: title || null,
        comment,
      },
      create: {
        userId: session.user.id,
        productId,
        rating: Math.min(5, Math.max(1, Number(rating))),
        title: title || null,
        comment,
      },
      include: {
        user: { select: { name: true, image: true } },
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
