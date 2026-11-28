import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        variants: {
          orderBy: { size: "asc" },
        },
        reviews: {
          include: {
            user: {
              select: { name: true, image: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product || product.status !== "ACTIVE") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        category: product.category,
        status: "ACTIVE",
        id: { not: product.id },
      },
      take: 4,
      include: { variants: true },
    });

    const reviewCount = product.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number(
            (product.reviews.reduce((s, r) => s + r.rating, 0) / reviewCount).toFixed(1)
          )
        : 0;

    return NextResponse.json({
      product: { ...product, reviewCount, avgRating },
      related,
    });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}
