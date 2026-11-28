import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import SiteSettings from "@/models/SiteSettings";
import { requireAuth } from "@/lib/api-helpers";
import { sendEmail } from "@/lib/mailer";
import { adminReturnRequestTemplate } from "@/lib/email-templates";

export async function GET(req, { params }) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const { id } = await params;
  const orderDoc = await Order.findById(id).populate("userId", "name email phone").lean();

  if (!orderDoc) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const ownerId = orderDoc.userId?._id?.toString() || orderDoc.userId?.toString();
  if (ownerId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      ...orderDoc,
      id: orderDoc._id.toString(),
      user: orderDoc.userId
        ? { name: orderDoc.userId.name, email: orderDoc.userId.email, phone: orderDoc.userId.phone }
        : null,
      items: (orderDoc.items || []).map((i) => ({ ...i, id: i._id.toString() })),
    },
  });
}

export async function PATCH(req, { params }) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const { id } = await params;
  const { action, returnReason } = await req.json();

  const order = await Order.findById(id);
  if (!order || order.userId.toString() !== session.user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (action === "REQUEST_RETURN") {
    if (order.orderStatus !== "DELIVERED") {
      return NextResponse.json(
        { error: "Returns can only be requested for delivered orders." },
        { status: 400 }
      );
    }
    order.returnStatus = "REQUESTED";
    order.returnReason = returnReason || "Size / fit exchange requested";
    await order.save();

    const updatedOrder = order.toJSON();
    SiteSettings.findOne({ key: "default" })
      .lean()
      .then((settings) => {
        const adminEmail =
          settings?.adminNotificationEmail || settings?.smtpUser || process.env.SMTP_USER;
        if (!adminEmail) return;
        return sendEmail({
          to: adminEmail,
          subject: `[Return Request] #${updatedOrder.orderNumber} — ${settings?.brandName || "ATELIER NOIR"}`,
          html: adminReturnRequestTemplate({
            order: updatedOrder,
            customerEmail: session.user.email,
            settings,
          }),
        });
      })
      .catch((err) => console.error("Admin return alert email failed:", err));

    return NextResponse.json({ order: updatedOrder });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
