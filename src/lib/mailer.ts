import "server-only";
import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string; html: string };

/**
 * Sends email through a Gmail account (GMAIL_USER + GMAIL_APP_PASSWORD, an app
 * password from Google Account → Security → App passwords). Without those, mail
 * isn't sent: in development the message is printed to the server log instead.
 */
export function mailConfigured() {
  return !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

export async function sendMail(mail: Mail): Promise<boolean> {
  if (!mailConfigured()) {
    if (process.env.NODE_ENV !== "production") console.info(`[mail not configured] To: ${mail.to}\n${mail.subject}\n${mail.text}`);
    else console.error("Email is not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing); could not send:", mail.subject);
    return false;
  }
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  try {
    await transport.sendMail({ from: `"J-Ease" <${process.env.GMAIL_USER}>`, ...mail });
    return true;
  } catch (err) {
    console.error("Sending email failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function resetEmail(name: string, link: string): Pick<Mail, "subject" | "text" | "html"> {
  const first = name.split(" ")[0];
  return {
    subject: "Reset your J-Ease password",
    text: `Hi ${first},\n\nSomeone (hopefully you) asked to reset your J-Ease password. Open this link within 30 minutes to choose a new one:\n\n${link}\n\nIf you didn't ask for this, you can ignore this email. Your password won't change.\n\nJ-Ease · Jobs Made Easy`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1c1a52">
  <div style="background:#1128a6;color:#fff;padding:16px 20px;border-radius:12px 12px 0 0;font-size:20px;font-weight:bold">J-Ease</div>
  <div style="border:1px solid #e3e5f0;border-top:0;padding:20px;border-radius:0 0 12px 12px">
    <p>Hi ${escapeHtml(first)},</p>
    <p>Someone (hopefully you) asked to reset your J-Ease password. This link works for 30 minutes:</p>
    <p style="text-align:center;margin:24px 0"><a href="${escapeHtml(link)}" style="background:#1128a6;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
    <p style="font-size:13px;color:#5b5f7a">If you didn't ask for this, ignore this email. Your password won't change.</p>
  </div>
</div>`,
  };
}
