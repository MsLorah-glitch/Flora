import type { Handler } from "@netlify/functions";
import { getDb } from "./_db";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: JSON.stringify({ success: false, message: "Method not allowed" }) };
  }

  const providedKey = event.headers["x-admin-key"] || event.headers["X-Admin-Key"];
  const expectedKey = process.env.ADMIN_API_KEY;

  if (!expectedKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, message: "Server missing ADMIN_API_KEY configuration." }),
    };
  }

  if (!providedKey || providedKey !== expectedKey) {
    return { statusCode: 401, body: JSON.stringify({ success: false, message: "Unauthorized" }) };
  }

  try {
    const db = getDb();
    const limit = Math.min(Number(event.queryStringParameters?.limit) || 100, 500);
    const tickets = db
      .prepare(`SELECT * FROM tickets ORDER BY created_at DESC LIMIT ?`)
      .all(limit);

    return { statusCode: 200, body: JSON.stringify({ success: true, tickets }) };
  } catch (err: any) {
    console.error("[tickets] failed to list tickets:", err);
    return { statusCode: 500, body: JSON.stringify({ success: false, message: "Internal error." }) };
  }
};
