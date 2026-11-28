import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import OtpToken from "@/models/OtpToken";
import SiteSettings from "@/models/SiteSettings";
import { sendEmail } from "@/lib/mailer";
import { otpEmailTemplate } from "@/lib/email-templates";

export async function POST(req) {
  try {
    const { email, password, purpose = "REGISTER" } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    await connectDB();
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).lean();

    if (purpose === "REGISTER") {
      if (user) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    } else if (purpose === "LOGIN") {
      if (!user || !user.password) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }
      if (!password) {
        return NextResponse.json({ error: "Password is required." }, { status: 400 });
      }
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }
    } else {
      return NextResponse.json({ error: "Invalid OTP purpose." }, { status: 400 });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpToken.findOneAndUpdate(
      { email: normalizedEmail, purpose },
      { otpHash, expiresAt },
      { upsert: true, new: true }
    );

    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    const brand = settings?.brandName || "ATELIER NOIR";

    const mailResult = await sendEmail({
      to: normalizedEmail,
      subject: `Your Verification Code: ${otp} — ${brand}`,
      html: otpEmailTemplate({ otp, purpose, settings }),
    });

    if (mailResult?.skipped) {
      return NextResponse.json(
        {
          error:
            "SMTP is not configured. Please add SMTP Username and App Password in Admin → CMS & Email.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error("POST /api/auth/send-otp error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to send verification OTP." },
      { status: 500 }
    );
  }
}
