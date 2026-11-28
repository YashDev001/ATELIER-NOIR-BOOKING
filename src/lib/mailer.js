import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Sends an HTML email using Nodemailer.
 * Falls back to console logging when SMTP credentials are not configured.
 */
export async function sendEmail({ to, subject, html }) {
  if (!to || !subject || !html) {
    throw new Error("Missing required email parameters (to, subject, html).");
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.info(`[Mailer Fallback] To: ${to} | Subject: ${subject}`);
    return { skipped: true, reason: "SMTP credentials not configured" };
  }

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || "ATELIER NOIR <noreply@ateliernoir.com>",
    to,
    subject,
    html,
  });

  return info;
}
