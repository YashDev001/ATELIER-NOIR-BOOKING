import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Category from "@/models/Category";

export async function GET() {
  try {
    await connectDB();
    const docs = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    const categories = docs.map((c) => ({ ...c, id: c._id.toString() }));
    return NextResponse.json(
      { categories },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ categories: [] });
  }
}
