import type { Handler } from "@netlify/functions";
import { getDb, nextTicketId } from "./_db";
import { sendAdminNotification, sendUserConfirmation } from "./_mailer";

const REQUIRED_FIELDS = ["fullName", "email", "phone", "os", "category", "priority", "description"] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ success: false, message: "Method not allowed" }) };
  }

  let body: Record<string, any>;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ success: false, message: "Invalid JSON body" }) };
  }

  for (const field of REQUIRED_FIELDS) {
    if (!body[field] || String(body[field]).trim() === "") {
      return {
        statusCode: 400,
        body: JSON.stringify({ success: false, message: `Missing required field: ${field}` }),
      };
    }
  }

  if (!EMAIL_RE.test(body.email)) {
    return { statusCode: 400, body: JSON.stringify({ success: false, message: "Invalid email address" }) };
  }

  // Basic sanitation / length limits to keep the DB and emails well-formed.
  const clean = (v: any, max = 2000) => String(v).trim().slice(0, max);

  const ticket = {
    fullName: clean(body.fullName, 120),
    email: clean(body.email, 160),
    phone: clean(body.phone, 40),
    organization: body.organization ? clean(body.organization, 160) : null,
    deviceName: body.deviceName ? clean(body.deviceName, 120) : null,
    os: clean(body.os, 60),
    category: clean(body.category, 80),
    priority: clean(body.priority, 20),
    description: clean(body.description, 4000),
  };

  try {
    const db = getDb();
    const ticketId = nextTicketId(db);

    db.prepare(
      `INSERT INTO tickets
        (ticket_id, full_name, email, phone, organization, device_name, os, category, priority, description)
       VALUES (@ticketId, @fullName, @email, @phone, @organization, @deviceName, @os, @category, @priority, @description)`
    ).run({ ticketId, ...ticket });

    const payload = { ticketId, ...ticket };

    // Fire both emails in parallel; a delivery failure must never block the
    // ticket from being confirmed to the user since it is already durably stored.
    const results = await Promise.allSettled([
      sendAdminNotification(payload),
      sendUserConfirmation(payload),
    ]);
    results.forEach((r, i) => {
      if (r.status === "rejected") {
        console.error(`[support] email #${i} failed:`, r.reason);
      }
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        ticketId,
        message: "Request submitted successfully.",
      }),
    };
  } catch (err: any) {
    console.error("[support] failed to create ticket:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, message: "Internal error creating support ticket." }),
    };
  }
};
