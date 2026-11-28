import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { getRazorpayInstance } from "@/lib/razorpay";

export async function POST(req) {
  const { errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { amount } = await req.json();
    const amountInPaise = Math.round(Number(amount || 0) * 100);

    if (amountInPaise <= 0) {
      return NextResponse.json({ error: "Invalid order amount." }, { status: 400 });
    }

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const rpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    return NextResponse.json({
      orderId: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json({ error: "Failed to initialize Razorpay payment." }, { status: 500 });
  }
}
