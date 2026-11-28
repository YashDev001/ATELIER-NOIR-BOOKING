import nodemailer from "nodemailer";
import connectDB from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";

/**
 * Sends an HTML email using Nodemailer.
 * Reads SMTP configuration dynamically from SiteSettings in MongoDB first,
 * falling back to process.env.SMTP_* if not set in Admin CMS.
 */
export async function sendEmail({ to, subject, html }) {
  if (!to || !subject || !html) {
    throw new Error("Missing required email parameters (to, subject, html).");
  }

  let settings = null;
  try {
    await connectDB();
    settings = await SiteSettings.findOne({ key: "default" }).lean();
  } catch {
    // Fallback to env vars if DB lookup fails
  }

  const host = settings?.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(settings?.smtpPort || process.env.SMTP_PORT || 587);
  const user = settings?.smtpUser || process.env.SMTP_USER;
  const pass = settings?.smtpPass || process.env.SMTP_PASS;
  const from =
    settings?.smtpFrom || process.env.SMTP_FROM || "ATELIER NOIR <noreply@ateliernoir.com>";

  if (!user || !pass) {
    console.info(`[Mailer Fallback] To: ${to} | Subject: ${subject}`);
    return { skipped: true, reason: "SMTP credentials not configured" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return transporter.sendMail({ from, to, subject, html });
}
