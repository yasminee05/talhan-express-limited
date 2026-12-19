import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const databasePath = join(process.env.LOCALAPPDATA ?? homedir(), "TalhanExpress", "quotes.sqlite");
const cookieName = "talhan_admin_session";
const sessionSeconds = 8 * 60 * 60;

function json(data: object, status = 200, cookie?: string) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(data, { status, headers });
}

function isLocal(request: Request) {
  const host = request.headers.get("host");
  return process.env.NODE_ENV === "development" &&
    (host === "localhost:3000" || host === "127.0.0.1:3000");
}

function sameOrigin(request: Request) {
  return request.headers.get("origin") === `http://${request.headers.get("host")}`;
}

function cookie(token: string, seconds: number) {
  // Local HTTP development only. Production must use HTTPS and Secure.
  return `${cookieName}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${seconds}`;
}

function getToken(request: Request) {
  const entry = request.headers.get("cookie")?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + "="));
  const token = entry?.slice(cookieName.length + 1) ?? "";
  return /^[a-f0-9]{64}$/.test(token) ? token : "";
}

function tokenHash(token: string) {
  const key = process.env.ADMIN_ACCESS_KEY;
  if (!key || !token) return "";
  return createHmac("sha256", key).update("talhan-session:" + token).digest("hex");
}

function validKey(received: unknown) {
  const expected = process.env.ADMIN_ACCESS_KEY;
  if (!expected || typeof received !== "string" || received.length > 256) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(expected), hash(received));
}

function openDatabase() {
  const db = new DatabaseSync(databasePath);
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        expires_at INTEGER NOT NULL
      )
    `);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

function authorized(db: DatabaseSync, request: Request) {
  const hash = tokenHash(getToken(request));
  if (!hash) return null;
  const row = db.prepare(
    "SELECT expires_at FROM admin_sessions WHERE token_hash = ? AND expires_at > ?"
  ).get(hash, Date.now());
  return row ? Number(row.expires_at) : null;
}

function unauthorized() {
  return json({ message: "Your session has expired. Please sign in." }, 401, cookie("", 0));
}

export async function POST(request: Request) {
  if (!isLocal(request)) return json({ message: "Dashboard unavailable." }, 404);
  if (!sameOrigin(request)) return json({ message: "Request blocked." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ message: "Expected JSON." }, 415);
  }
  let key: unknown;
  try {
    const body = await request.text();
    if (body.length > 2000) return json({ message: "Request too large." }, 413);
    key = JSON.parse(body)?.key;
  } catch {
    return json({ message: "Invalid request." }, 400);
  }
  if (!validKey(key)) return json({ message: "Invalid admin access key." }, 401);

  try {
    const db = openDatabase();
    try {
      const token = randomBytes(32).toString("hex");
      const expiresAt = Date.now() + sessionSeconds * 1000;
      db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(Date.now());
      const previous = tokenHash(getToken(request));
      if (previous) db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(previous);
      db.prepare("INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)")
        .run(tokenHash(token), expiresAt);
      return json({ success: true, expiresAt }, 200, cookie(token, sessionSeconds));
    } finally {
      db.close();
    }
  } catch {
    return json({ message: "Unable to start session." }, 500);
  }
}

export async function GET(request: Request) {
  if (!isLocal(request)) return json({ message: "Dashboard unavailable." }, 404);
  if (!getToken(request)) return unauthorized();

  try {
    const db = openDatabase();
    try {
      const expiresAt = authorized(db, request);
      if (!expiresAt) return unauthorized();
      const quotes = db.prepare(`
        SELECT * FROM quotes ORDER BY created_at DESC LIMIT 100
      `).all();
      return json({ success: true, quotes, expiresAt });
    } finally {
      db.close();
    }
  } catch {
    return json({ message: "Unable to load quote requests." }, 500);
  }
}

export async function PATCH(request: Request) {
  if (!isLocal(request)) return json({ message: "Dashboard unavailable." }, 404);
  if (!sameOrigin(request)) return json({ message: "Request blocked." }, 403);
  if (!getToken(request)) return unauthorized();
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ message: "Expected JSON." }, 415);
  }
  try {
    const body = await request.text();
    if (body.length > 2000) return json({ message: "Request too large." }, 413);
    const { id, status } = JSON.parse(body);
    if (typeof id !== "string" || !["New", "In Progress", "Completed"].includes(status)) {
      return json({ message: "Invalid update." }, 400);
    }
    const db = openDatabase();
    try {
      if (!authorized(db, request)) return unauthorized();
      const result = db.prepare("UPDATE quotes SET status = ? WHERE id = ?").run(status, id);
      if (Number(result.changes) === 0) return json({ message: "Quote not found." }, 404);
      return json({ success: true, message: "Quote status updated." });
    } finally {
      db.close();
    }
  } catch {
    return json({ message: "Unable to update quote status." }, 500);
  }
}

export async function DELETE(request: Request) {
  if (!isLocal(request)) return json({ message: "Dashboard unavailable." }, 404);
  if (!sameOrigin(request)) return json({ message: "Request blocked." }, 403);
  const hash = tokenHash(getToken(request));
  if (!hash) return json({ success: true }, 200, cookie("", 0));
  try {
    const db = openDatabase();
    try {
      db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(hash);
      return json({ success: true }, 200, cookie("", 0));
    } finally {
      db.close();
    }
  } catch {
    return json({ message: "Unable to sign out. Try again." }, 500);
  }
}
