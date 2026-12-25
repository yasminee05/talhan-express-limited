import { NextRequest, NextResponse, connection } from "next/server";
import { createHash } from "node:crypto";
import { getDriverDb } from "../../../lib/driver-db";
import sharp from "sharp";

const MAX_SIZE = 5 * 1024 * 1024;

function json(message: string, status = 200) {
  return NextResponse.json({ message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function getDriverId(
  request: NextRequest,
  db: ReturnType<typeof getDriverDb>
) {
  const token = request.cookies.get("driver_session")?.value;

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const sessionsExist = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type = 'table' AND name = 'driver_sessions'
  `).get();

  if (!sessionsExist) return null;

  const hash = createHash("sha256")
    .update(token)
    .digest("hex");

  const driver = db.prepare(`
    SELECT d.id
    FROM drivers d
    JOIN driver_sessions s ON d.id = s.driver_id
    WHERE s.token_hash = ?
      AND s.expires_at > ?
      AND d.status = 'approved'
  `).get(hash, Date.now());

  return driver ? Number(driver.id) : null;
}

function createPhotoTable(db: ReturnType<typeof getDriverDb>) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS driver_avatars (
      driver_id INTEGER PRIMARY KEY,
      image BLOB NOT NULL,
      FOREIGN KEY (driver_id) REFERENCES drivers(id)
    )
  `);
}

function validBackground(pixels: Buffer) {
  let white = 0;
  let black = 0;
  let total = 0;

  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 8) {

      const backgroundArea =
        y < 60 ||
        (y < 340 && (x < 40 || x > 472));

      if (!backgroundArea) continue;

      const index = (y * 512 + x) * 4;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const a = pixels[index + 3];

      total++;

      if (a >= 250 && Math.min(r, g, b) >= 218) {
        white++;
      }

      if (a >= 250 && Math.max(r, g, b) <= 52) {
        black++;
      }
    }
  }

  return white / total >= 0.8 ||
    black / total >= 0.8;
}

async function readImage(request: NextRequest) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const chunks: Buffer[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      size += value.length;

      if (size > MAX_SIZE) {
        await reader.cancel();
        return null;
      }

      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks);
}

export async function GET(request: NextRequest) {
  await connection();

  const db = getDriverDb();

  try {
    const id = getDriverId(request, db);

    if (!id) return json("Please sign in.", 401);

    createPhotoTable(db);

    const row = db.prepare(`
      SELECT image FROM driver_avatars
      WHERE driver_id = ?
    `).get(id) as { image: Uint8Array } | undefined;

    if (!row) return json("No profile picture.", 404);

    return new Response(new Uint8Array(row.image), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } finally {
    db.close();
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return json("Request blocked.", 403);
  }

  const db = getDriverDb();

  try {
    const id = getDriverId(request, db);

    if (!id) return json("Please sign in.", 401);

    const input = await readImage(request);

    if (!input || !input.length) {
      return json("Choose an image smaller than 5 MB.", 400);
    }

    const jpeg = input.subarray(0, 3).toString("hex") === "ffd8ff";

    const png = input.subarray(0, 8).toString("hex") ===
      "89504e470d0a1a0a";

    const webp =
      input.subarray(0, 4).toString() === "RIFF" &&
      input.subarray(8, 12).toString() === "WEBP";

    if (!jpeg && !png && !webp) {
      return json("Use a JPEG, PNG or WebP image.", 400);
    }

    let image: Buffer;

    try {
      const pixels = await sharp(input, {
        limitInputPixels: 25000000,
        failOn: "error",
      })
        .rotate()
        .resize(512, 512, { fit: "cover" })
        .toColourspace("srgb")
        .ensureAlpha()
        .raw()
        .toBuffer();

      if (!validBackground(pixels)) {
        return json(
          "Please use a plain white or black background.",
          400
        );
      }

      image = await sharp(pixels, {
        raw: {
          width: 512,
          height: 512,
          channels: 4,
        },
      })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 85 })
        .toBuffer();

    } catch {
      return json("Unable to process this image.", 400);
    }

    if (getDriverId(request, db) !== id) {
      return json("Please sign in again.", 401);
    }

    createPhotoTable(db);

    db.prepare(`
      INSERT INTO driver_avatars (driver_id, image)
      VALUES (?, ?)
      ON CONFLICT(driver_id)
      DO UPDATE SET image = excluded.image
    `).run(id, image);

    return json("Profile picture updated.");

  } finally {
    db.close();
  }
}

export async function DELETE(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return json("Request blocked.", 403);
  }

  const db = getDriverDb();

  try {
    const id = getDriverId(request, db);

    if (!id) return json("Please sign in.", 401);

    createPhotoTable(db);

    db.prepare(`
      DELETE FROM driver_avatars
      WHERE driver_id = ?
    `).run(id);

    return json("Profile picture removed.");

  } finally {
    db.close();
  }
}