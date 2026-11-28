import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/api-helpers";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
    },
  });

  return NextResponse.json({ user });
}

export async function PATCH(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { name, phone } = await req.json();
  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(name ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: phone?.trim() || null } : {}),
    },
    select: { id: true, name: true, email: true, phone: true },
  });

  return NextResponse.json({ user });
}

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json();
  const { fullName, phone, line1, line2, city, state, postalCode, isDefault } = body;

  if (!fullName || !phone || !line1 || !city || !state || !postalCode) {
    return NextResponse.json({ error: "All required address fields must be filled." }, { status: 400 });
  }

  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: session.user.id,
      fullName,
      phone,
      line1,
      line2: line2 || null,
      city,
      state,
      postalCode,
      isDefault: Boolean(isDefault),
    },
  });

  return NextResponse.json({ address }, { status: 201 });
}

export async function DELETE(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const addressId = searchParams.get("id");
  if (!addressId) {
    return NextResponse.json({ error: "Address ID is required." }, { status: 400 });
  }

  await prisma.address.deleteMany({
    where: { id: addressId, userId: session.user.id },
  });

  return NextResponse.json({ success: true });
}
