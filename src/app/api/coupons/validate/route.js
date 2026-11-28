import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Coupon from "@/models/Coupon";

export async function POST(req) {
  try {
    const { code, subtotal } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
    }

    await connectDB();
    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() }).lean();

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: "Invalid or inactive coupon code." }, { status: 404 });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
    }

    if (coupon.maxUsage && coupon.usedCount >= coupon.maxUsage) {
      return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
    }

    const cartSubtotal = Number(subtotal || 0);
    if (cartSubtotal < coupon.minCartValue) {
      return NextResponse.json(
        { error: `Minimum cart value of ₹${coupon.minCartValue} required.` },
        { status: 400 }
      );
    }

    const discount =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((cartSubtotal * coupon.discountValue) / 100)
        : Math.round(coupon.discountValue);

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discount: Math.min(discount, cartSubtotal),
    });
  } catch (error) {
    console.error("Coupon validate error:", error);
    return NextResponse.json({ error: "Failed to validate coupon." }, { status: 500 });
  }
}
