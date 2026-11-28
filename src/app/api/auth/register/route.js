import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import OtpToken from "@/models/OtpToken";
import SiteSettings from "@/models/SiteSettings";
import { sendEmail } from "@/lib/mailer";
import { welcomeEmailTemplate } from "@/lib/email-templates";

export async function POST(req) {
  try {
    const { name, email, password, phone, otp } = await req.json();

    if (!name || !email || !password || !otp) {
      return NextResponse.json(
        { error: "Name, email, password, and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    await connectDB();
    const normalizedEmail = email.toLowerCase().trim();

    const tokenDoc = await OtpToken.findOne({
      email: normalizedEmail,
      purpose: "REGISTER",
    });

    if (!tokenDoc || new Date(tokenDoc.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "OTP has expired or was not requested. Please resend OTP." },
        { status: 400 }
      );
    }

    const isValidOtp = await bcrypt.compare(String(otp).trim(), tokenDoc.otpHash);
    if (!isValidOtp) {
      return NextResponse.json({ error: "Invalid verification OTP." }, { status: 400 });
    }

    const existing = await User.findOne({ email: normalizedEmail }).select("_id").lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || undefined,
      role: "CUSTOMER",
    });

    await OtpToken.deleteOne({ _id: tokenDoc._id });

    SiteSettings.findOne({ key: "default" })
      .lean()
      .then((settings) =>
        sendEmail({
          to: user.email,
          subject: settings?.welcomeEmailSubject || "Welcome to ATELIER NOIR",
          html: welcomeEmailTemplate({ name: user.name, settings }),
        })
      )
      .catch((err) => console.error("Welcome email failed:", err));

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
