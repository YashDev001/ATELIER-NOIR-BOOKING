import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-helpers";

export async function GET(req, { params }) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { name: true, email: true, phone: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(req, { params }) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const { action, returnReason } = await req.json();

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (action === "REQUEST_RETURN") {
    if (order.orderStatus !== "DELIVERED") {
      return NextResponse.json(
        { error: "Returns can only be requested for delivered orders." },
        { status: 400 }
      );
    }
    const updated = await prisma.order.update({
      where: { id },
      data: {
        returnStatus: "REQUESTED",
        returnReason: returnReason || "Size / fit exchange requested",
      },
      include: { items: true },
    });
    return NextResponse.json({ order: updated });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
