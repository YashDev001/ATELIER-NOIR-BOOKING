import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import User from "@/models/User";
import SiteSettings from "@/models/SiteSettings";
import { requireAuth } from "@/lib/api-helpers";
import { calculateTotals, generateOrderNumber } from "@/lib/utils";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { sendEmail } from "@/lib/mailer";
import {
  orderConfirmationTemplate,
  adminNewOrderTemplate,
} from "@/lib/email-templates";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await Order.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const orders = docs.map((o) => ({
    ...o,
    id: o._id.toString(),
    items: (o.items || []).map((i) => ({ ...i, id: i._id.toString() })),
  }));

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
      saveAddress,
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

    await connectDB();

    // Resolve valid MongoDB userId (handles stale pre-migration JWT cookies)
    let resolvedUserId = session.user.id;
    if (!mongoose.Types.ObjectId.isValid(resolvedUserId)) {
      const dbUser = session.user.email
        ? await User.findOne({ email: session.user.email.toLowerCase() }).select("_id").lean()
        : null;
      if (!dbUser) {
        return NextResponse.json(
          { error: "Session expired. Please sign out and sign in again." },
          { status: 401 }
        );
      }
      resolvedUserId = dbUser._id.toString();
    }

    const productIds = [...new Set(items.map((i) => i.productId))];
    if (productIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return NextResponse.json(
        { error: "Your bag contains outdated items. Please clear your bag and re-add them." },
        { status: 400 }
      );
    }

    const [products, coupon, settings] = await Promise.all([
      Product.find({ _id: { $in: productIds } }),
      couponCode ? Coupon.findOne({ code: couponCode.toUpperCase().trim() }) : Promise.resolve(null),
      SiteSettings.findOne({ key: "default" }).lean(),
    ]);

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    const verifiedItems = [];

    for (const cartItem of items) {
      const product = productMap.get(cartItem.productId);
      const variant = product?.variants?.id(cartItem.variantId);
      if (!product || !variant || variant.stock < cartItem.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${cartItem.productName || "item"}.` },
          { status: 400 }
        );
      }
      variant.stock -= Number(cartItem.quantity);
      verifiedItems.push({
        productId: product._id,
        variantId: variant._id.toString(),
        productName: product.name,
        productImage: product.images[0] || "",
        size: variant.size,
        colorName: variant.colorName,
        price: product.price,
        quantity: Number(cartItem.quantity),
      });
    }

    const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    let discount = 0;
    let appliedCoupon = null;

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

    const totals = calculateTotals(verifiedItems, discount);

    await Promise.all(products.map((p) => p.save()));
    if (appliedCoupon) {
      await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { usedCount: 1 } });
    }
    if (saveAddress) {
      await User.updateOne(
        { _id: resolvedUserId },
        {
          $push: {
            addresses: {
              fullName: address.fullName,
              phone: address.phone,
              line1: address.line1,
              line2: address.line2 || "",
              city: address.city,
              state: address.state,
              postalCode: address.postalCode,
              country: address.country || "India",
              isDefault: false,
            },
          },
        }
      );
    }

    const orderDoc = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: resolvedUserId,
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
      items: verifiedItems,
    });

    const order = orderDoc.toJSON();

    if (session.user.email) {
      const subjectPrefix = settings?.orderConfirmSubject || "Order Confirmed";
      sendEmail({
        to: session.user.email,
        subject: `${subjectPrefix} #${order.orderNumber} — ${settings?.brandName || "ATELIER NOIR"}`,
        html: orderConfirmationTemplate({ order, userName: session.user.name, settings }),
      }).catch((err) => console.error("Order confirmation email failed:", err));
    }

    const adminEmail =
      settings?.adminNotificationEmail || settings?.smtpUser || process.env.SMTP_USER;
    if (adminEmail) {
      sendEmail({
        to: adminEmail,
        subject: `[New Order] #${order.orderNumber} (₹${Number(order.total).toLocaleString("en-IN")}) — ${settings?.brandName || "ATELIER NOIR"}`,
        html: adminNewOrderTemplate({
          order,
          customerName: session.user.name,
          customerEmail: session.user.email,
          settings,
        }),
      }).catch((err) => console.error("Admin order alert email failed:", err));
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to place order." },
      { status: 500 }
    );
  }
}
