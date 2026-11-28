import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireAuth } from "@/lib/api-helpers";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const user = await User.findById(session.user.id)
    .select("name email phone role addresses")
    .lean();

  if (!user) return NextResponse.json({ user: null });

  return NextResponse.json({
    user: {
      ...user,
      id: user._id.toString(),
      addresses: (user.addresses || [])
        .map((a) => ({ ...a, id: a._id.toString() }))
        .sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
    },
  });
}

export async function PATCH(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  await connectDB();
  const { name, phone } = await req.json();
  const user = await User.findByIdAndUpdate(
    session.user.id,
    {
      ...(name ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: phone?.trim() || null } : {}),
    },
    { new: true }
  ).select("name email phone");

  return NextResponse.json({
    user: user ? { id: user._id.toString(), name: user.name, email: user.email, phone: user.phone } : null,
  });
}

export async function POST(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { fullName, phone, line1, line2, city, state, postalCode, isDefault } = await req.json();
  if (!fullName || !phone || !line1 || !city || !state || !postalCode) {
    return NextResponse.json({ error: "All required address fields must be filled." }, { status: 400 });
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  if (isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push({
    fullName,
    phone,
    line1,
    line2: line2 || "",
    city,
    state,
    postalCode,
    isDefault: Boolean(isDefault),
  });
  await user.save();

  const added = user.addresses[user.addresses.length - 1];
  return NextResponse.json({ address: { ...added.toObject(), id: added._id.toString() } }, { status: 201 });
}

export async function DELETE(req) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const addressId = searchParams.get("id");
  if (!addressId) {
    return NextResponse.json({ error: "Address ID is required." }, { status: 400 });
  }

  await connectDB();
  await User.updateOne(
    { _id: session.user.id },
    { $pull: { addresses: { _id: addressId } } }
  );

  return NextResponse.json({ success: true });
}
