import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHmac } from "node:crypto";
import { getDriverDb } from "../../../lib/driver-db";

const adminDatabase = join(
  process.env.LOCALAPPDATA ?? homedir(),
  "TalhanExpress",
  "quotes.sqlite"
);

function json(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function isLocal(request: Request) {
  const host = request.headers.get("host");

  return process.env.NODE_ENV === "development" &&
    (host === "localhost:3000" || host === "127.0.0.1:3000");
}

function authorized(request: Request) {
  const key = process.env.ADMIN_ACCESS_KEY;

  const entry = request.headers.get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("talhan_admin_session="));

  const token = entry?.split("=")[1] ?? "";

  if (!key || !/^[a-f0-9]{64}$/.test(token)) {
    return false;
  }

  const hash = createHmac("sha256", key)
    .update("talhan-session:" + token)
    .digest("hex");

  const db = new DatabaseSync(adminDatabase, {
    readOnly: true,
  });

  try {
    const session = db.prepare(`
      SELECT expires_at FROM admin_sessions
      WHERE token_hash = ? AND expires_at > ?
    `).get(hash, Date.now());

    return Boolean(session);
  } finally {
    db.close();
  }
}

export async function GET(request: Request) {
  if (!isLocal(request)) {
    return json({ message: "Dashboard unavailable." }, 404);
  }

  try {
    if (!authorized(request)) {
      return json({ message: "Please sign in as admin." }, 401);
    }

    const db = getDriverDb();

    try {
      const drivers = db.prepare(`
        SELECT id, name, email, phone, status, created_at
        FROM drivers
        ORDER BY
          CASE WHEN status = 'pending' THEN 0 ELSE 1 END,
          created_at DESC
        LIMIT 100
      `).all();

      return json({ success: true, drivers });
    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to load drivers."
    }, 500);
  }
}

export async function PATCH(request: Request) {
  if (!isLocal(request)) {
    return json({ message: "Dashboard unavailable." }, 404);
  }

  if (
    request.headers.get("origin") !==
    `http://${request.headers.get("host")}`
  ) {
    return json({ message: "Request blocked." }, 403);
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ message: "Expected JSON." }, 415);
  }

  try {
    if (!authorized(request)) {
      return json({ message: "Please sign in as admin." }, 401);
    }

    const body = await request.json();
    const id = body?.id;
    const status = body?.status;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !["approved", "rejected", "pending"].includes(status)
    ) {
      return json({ message: "Invalid update." }, 400);
    }

    const db = getDriverDb();

    try {
      const result = db.prepare(`
        UPDATE drivers
        SET status = ?
        WHERE id = ?
      `).run(status, id);

      if (Number(result.changes) === 0) {
        return json({ message: "Driver not found." }, 404);
      }

      if (status !== "approved") {
        const sessionsExist = db.prepare(`
          SELECT name FROM sqlite_master
          WHERE type = 'table' AND name = 'driver_sessions'
        `).get();

        if (sessionsExist) {
          db.prepare(`
            DELETE FROM driver_sessions
            WHERE driver_id = ?
          `).run(id);
        }
      }

      return json({
        success: true,
        message: "Driver status updated.",
      });

    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to update driver."
    }, 500);
  }
}