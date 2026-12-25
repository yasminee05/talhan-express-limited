import { NextResponse } from "next/server";
import { getDriverDb } from "../../../lib/driver-db";
import {
  scrypt,
  timingSafeEqual,
  randomBytes,
  createHash,
} from "node:crypto";

type Driver = {
  id: number;
  password_hash: string;
  status: string;
};

async function verifyPassword(
  password: string,
  storedHash: string
) {
  const [salt, hash] = storedHash.split(":");

  if (!salt || !hash || hash.length !== 128) {
    return false;
  }

  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 256 * 1024 * 1024,
    }, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });

  const expected = Buffer.from(hash, "hex");

  return expected.length === key.length &&
    timingSafeEqual(expected, key);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || email.length > 254 ||
        !password || password.length > 128) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 400 }
      );
    }

    const db = getDriverDb();

    try {
      const driver = db.prepare(`
        SELECT id, password_hash, status
        FROM drivers
        WHERE email = ?
      `).get(email) as Driver | undefined;

      const passwordHash = driver?.password_hash ??
        `${"0".repeat(32)}:${"0".repeat(128)}`;

      const validPassword = await verifyPassword(
        password,
        passwordHash
      );

      if (!driver || !validPassword) {
        return NextResponse.json(
          { message: "Invalid email or password." },
          { status: 401 }
        );
      }

      if (driver.status !== "approved") {
        return NextResponse.json(
          {
            message: driver.status === "pending"
              ? "Your account is awaiting admin approval."
              : "Your account is not approved. Contact your administrator.",
          },
          { status: 403 }
        );
      }

      db.exec(`
        CREATE TABLE IF NOT EXISTS driver_sessions (
          token_hash TEXT PRIMARY KEY,
          driver_id INTEGER NOT NULL,
          expires_at INTEGER NOT NULL,
          FOREIGN KEY (driver_id) REFERENCES drivers(id)
        )
      `);

      const token = randomBytes(32).toString("hex");

      const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

      const maxAge = 60 * 60 * 24;
      const expiresAt = Date.now() + maxAge * 1000;

      db.prepare(`
        DELETE FROM driver_sessions
        WHERE expires_at <= ?
      `).run(Date.now());

      db.prepare(`
        INSERT INTO driver_sessions
        (token_hash, driver_id, expires_at)
        VALUES (?, ?, ?)
      `).run(tokenHash, driver.id, expiresAt);

      const response = NextResponse.json({
        message: "Login successful.",
      });

      response.cookies.set("driver_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge,
      });

      return response;

    } finally {
      db.close();
    }

  } catch (error) {
    console.error("Driver login error:", error);

    return NextResponse.json(
      { message: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}