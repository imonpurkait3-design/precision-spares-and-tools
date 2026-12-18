import nodemailer from "nodemailer";

export async function sendAdminNotificationEmail(params: {
  subject: string;
  text: string;
  html: string;
  to?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = params.to || process.env.ADMIN_NOTIFICATION_EMAIL;

  if (!host || !user || !pass || !to) {
    console.info(
      `[Email Notification Deferred — SMTP not configured] Subject: ${params.subject}`
    );
    return { sent: false, reason: "SMTP environment variables not configured" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || user,
    to,
    subject: params.subject,
    text: params.text,
    html: params.html
  });

  return { sent: true };
}
