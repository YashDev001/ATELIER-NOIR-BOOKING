import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-helpers";
import { calculateTotals, generateOrderNumber } from "@/lib/utils";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { sendEmail } from "@/lib/mailer";
import { orderConfirmationTemplate } from "@/lib/email-templates";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const {
      items,
      address,
      couponCode,
      paymentMethod,
      gstRequested,
      gstNumber,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    if (!address?.fullName || !address?.line1 || !address?.city || !address?.postalCode) {
      return NextResponse.json({ error: "Complete shipping address is required." }, { status: 400 });
    }

    if (paymentMethod === "RAZORPAY") {
      const isAuthentic = verifyRazorpaySignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });
      if (!isAuthentic) {
        return NextResponse.json({ error: "Razorpay payment verification failed." }, { status: 400 });
      }
    }

    // Validate items & stock against DB
    const verifiedItems = [];
    for (const cartItem of items) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: cartItem.variantId },
        include: { product: true },
      });
      if (!variant || variant.stock < cartItem.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${cartItem.productName || "item"}.` },
          { status: 400 }
        );
      }
      verifiedItems.push({
        productId: variant.productId,
        variantId: variant.id,
        productName: variant.product.name,
        productImage: variant.product.images[0] || "",
        size: variant.size,
        colorName: variant.colorName,
        price: variant.product.price,
        quantity: Number(cartItem.quantity),
      });
    }

    const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    let discount = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase().trim() },
      });
      if (
        coupon &&
        coupon.isActive &&
        subtotal >= coupon.minCartValue &&
        (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
        (!coupon.maxUsage || coupon.usedCount < coupon.maxUsage)
      ) {
        discount =
          coupon.discountType === "PERCENTAGE"
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : Math.round(coupon.discountValue);
        appliedCoupon = coupon;
      }
    }

    const totals = calculateTotals(verifiedItems, discount);

    const order = await prisma.$transaction(async (tx) => {
      for (const item of verifiedItems) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      if (appliedCoupon) {
        await tx.coupon.update({
          where: { id: appliedCoupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session.user.id,
          addressSnapshot: address,
          gstRequested: Boolean(gstRequested),
          gstNumber: gstRequested ? gstNumber || null : null,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shippingFee,
          tax: totals.tax,
          total: totals.total,
          couponCode: appliedCoupon?.code || null,
          paymentMethod: paymentMethod === "RAZORPAY" ? "RAZORPAY" : "COD",
          paymentStatus: paymentMethod === "RAZORPAY" ? "PAID" : "PENDING",
          razorpayOrderId: razorpayOrderId || null,
          razorpayPaymentId: razorpayPaymentId || null,
          orderStatus: "PLACED",
          items: {
            create: verifiedItems,
          },
        },
        include: { items: true },
      });
    });

    try {
      await sendEmail({
        to: session.user.email,
        subject: `Order Confirmed #${order.orderNumber} — ATELIER NOIR`,
        html: orderConfirmationTemplate({
          order,
          userName: session.user.name,
        }),
      });
    } catch (mailError) {
      console.error("Order confirmation email failed:", mailError);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
