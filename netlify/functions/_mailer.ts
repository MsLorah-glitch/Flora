import nodemailer from "nodemailer";

export interface TicketPayload {
  ticketId: string;
  fullName: string;
  email: string;
  phone: string;
  organization?: string;
  deviceName?: string;
  os: string;
  category: string;
  priority: string;
  description: string;
}

const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || "florahgodfrey331@gmail.com";

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    // No SMTP configured (e.g. local dev without a .env). We don't throw —
    // ticket creation should still succeed — we just skip sending email and
    // log it so it's obvious in the function logs / terminal.
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendAdminNotification(t: TicketPayload) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[mailer] SMTP not configured — skipped admin email for ${t.ticketId}`);
    return;
  }

  await transporter.sendMail({
    from: `"SYSTEM WITNESS Alerts" <${process.env.SMTP_USER}>`,
    to: ADMIN_EMAIL,
    subject: `[${t.priority.toUpperCase()}] New Support Request — ${t.ticketId}`,
    text: [
      `New support request submitted.`,
      ``,
      `Tracking ID: ${t.ticketId}`,
      `Name: ${t.fullName}`,
      `Email: ${t.email}`,
      `Phone: ${t.phone}`,
      `Organization: ${t.organization || "-"}`,
      `Device: ${t.deviceName || "-"}`,
      `Operating System: ${t.os}`,
      `Category: ${t.category}`,
      `Priority: ${t.priority}`,
      ``,
      `Description:`,
      t.description,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;background:#07111F;color:#fff;padding:24px;border-radius:12px;">
        <h2 style="color:#00D4FF;margin-top:0;">New Support Request</h2>
        <p style="color:#8FA3BF;">Tracking ID: <strong style="color:#fff;">${t.ticketId}</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#8FA3BF;">Name</td><td>${t.fullName}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Email</td><td>${t.email}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Phone</td><td>${t.phone}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Organization</td><td>${t.organization || "-"}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Device</td><td>${t.deviceName || "-"}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">OS</td><td>${t.os}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Category</td><td>${t.category}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Priority</td><td>${t.priority}</td></tr>
        </table>
        <p style="margin-top:16px;color:#8FA3BF;">Description</p>
        <p style="white-space:pre-wrap;">${t.description}</p>
      </div>
    `,
  });
}

export async function sendUserConfirmation(t: TicketPayload) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[mailer] SMTP not configured — skipped confirmation email for ${t.ticketId}`);
    return;
  }

  await transporter.sendMail({
    from: `"SYSTEM WITNESS Support" <${process.env.SMTP_USER}>`,
    to: t.email,
    subject: `Request Received — ${t.ticketId} | SYSTEM WITNESS™`,
    text: [
      `Hi ${t.fullName},`,
      ``,
      `Your support request has been received and logged.`,
      ``,
      `Tracking ID: ${t.ticketId}`,
      `Priority: ${t.priority}`,
      `Category: ${t.category}`,
      ``,
      `Our team will respond according to the priority level you selected.`,
      `Please keep this tracking ID for reference.`,
      ``,
      `— SYSTEM WITNESS™ Support`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;background:#07111F;color:#fff;padding:24px;border-radius:12px;">
        <h2 style="color:#00D4FF;margin-top:0;">Request Submitted Successfully</h2>
        <p>Hi ${t.fullName},</p>
        <p style="color:#8FA3BF;">Your support request has been received and logged. Our team will respond according to the priority level you selected.</p>
        <div style="font-family:monospace;font-size:20px;padding:12px 20px;border:1px dashed #66F2FF55;border-radius:10px;display:inline-block;color:#00D4FF;margin:12px 0;">${t.ticketId}</div>
        <p style="color:#8FA3BF;font-size:13px;">— SYSTEM WITNESS™ Support</p>
      </div>
    `,
  });
}
