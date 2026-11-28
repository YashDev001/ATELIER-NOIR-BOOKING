import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import HeroBanner from "@/models/HeroBanner";

export async function GET() {
  await connectDB();
  const docs = await HeroBanner.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
  const banners = docs.map((b) => ({ ...b, id: b._id.toString() }));
  return NextResponse.json(
    { banners },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
  );
}
