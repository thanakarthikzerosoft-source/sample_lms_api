import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email delivery is not configured.");
    }

    console.info(`[development email] to=${to} subject="${subject}"\n${html}`);
    return;
  }

  const { error } = await new Resend(apiKey).emails.send({ from, to, subject, html });
  if (error) {
    throw new Error("Email delivery failed.");
  }
}

export async function sendVerificationEmail(to: string, name: string, token: string) {
  const verifyUrl = `${process.env.UI_APP_URL ?? "http://localhost:3000"}/verify-email?token=${encodeURIComponent(token)}`;
  await sendEmail(
    to,
    "Confirm your Learnly account",
    `<p>Hi ${escapeHtml(name)},</p><p>Confirm your email address to activate your Learnly account.</p><p><a href="${verifyUrl}">Confirm email address</a></p><p>This link expires in 24 hours.</p>`,
  );
}

export async function sendPasswordResetEmail(to: string, name: string, token: string) {
  const resetUrl = `${process.env.UI_APP_URL ?? "http://localhost:3000"}/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail(
    to,
    "Reset your Learnly password",
    `<p>Hi ${escapeHtml(name)},</p><p>We received a request to reset your Learnly password.</p><p><a href="${resetUrl}">Choose a new password</a></p><p>This link expires in 1 hour. If you did not request a reset, you can ignore this email.</p>`,
  );
}
