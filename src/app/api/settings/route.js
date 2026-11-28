import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";

export async function GET() {
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: "default" })
      .select(
        "-smtpHost -smtpPort -smtpUser -smtpPass -smtpFrom -welcomeEmailSubject -welcomeEmailBody -orderConfirmSubject -orderShippedSubject -orderDeliveredSubject -returnStatusSubject -emailFooterText"
      )
      .lean();

    return NextResponse.json(
      { settings: doc || null },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ settings: null });
  }
}
