import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHmac } from "node:crypto";
import { connection } from "next/server";
import { getShipmentDb } from "../../../lib/shipment-db";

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

function sameOrigin(request: Request) {
  return request.headers.get("origin") ===
    `http://${request.headers.get("host")}`;
}

function authorized(request: Request) {
  const key = process.env.ADMIN_ACCESS_KEY;

  const entry = request.headers.get("cookie")
    ?.split(";")
    .map(part => part.trim())
    .find(part => part.startsWith("talhan_admin_session="));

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
      SELECT expires_at
      FROM admin_sessions
      WHERE token_hash = ?
        AND expires_at > ?
    `).get(hash, Date.now());

    return Boolean(session);

  } finally {
    db.close();
  }
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(request: Request) {
  await connection();

  if (!isLocal(request)) {
    return json({ message: "Dashboard unavailable." }, 404);
  }

  try {
    if (!authorized(request)) {
      return json({ message: "Please sign in as admin." }, 401);
    }

    const db = getShipmentDb();

    try {
      const shipments = db.prepare(`
        SELECT
          s.*,
          d.name AS driver_name
        FROM shipments s
        LEFT JOIN drivers d ON s.driver_id = d.id
        ORDER BY s.created_at DESC, s.id DESC
        LIMIT 200
      `).all();

      const drivers = db.prepare(`
        SELECT id, name
        FROM drivers
        WHERE status = 'approved'
        ORDER BY name
      `).all();

      return json({
        success: true,
        shipments,
        drivers,
      });

    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to load shipments."
    }, 500);
  }
}

export async function POST(request: Request) {
  if (!isLocal(request)) {
    return json({ message: "Dashboard unavailable." }, 404);
  }

  if (!sameOrigin(request)) {
    return json({ message: "Request blocked." }, 403);
  }

  try {
    if (!authorized(request)) {
      return json({ message: "Please sign in as admin." }, 401);
    }

    const body = await request.json();

    const customerName = cleanText(body?.customer_name);
    const cargo = cleanText(body?.cargo);
    const pickupAddress = cleanText(body?.pickup_address);
    const deliveryAddress = cleanText(body?.delivery_address);
    const pickupDate = cleanText(body?.pickup_date);
    const deliveryDate = cleanText(body?.delivery_date);
    const notes = cleanText(body?.notes);
    const driverId = body?.driver_id ?? null;

    if (
      !customerName || customerName.length > 200 ||
      !cargo || cargo.length > 1000 ||
      !pickupAddress || pickupAddress.length > 500 ||
      !deliveryAddress || deliveryAddress.length > 500 ||
      notes.length > 2000 ||
      (pickupDate && !/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) ||
      (deliveryDate && !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) ||
      (pickupDate && deliveryDate && deliveryDate < pickupDate) ||
      (driverId !== null &&
        (!Number.isSafeInteger(driverId) || driverId <= 0))
    ) {
      return json({
        message: "Please enter valid shipment details."
      }, 400);
    }

    const db = getShipmentDb();

    try {
      const status = driverId === null
        ? "unassigned"
        : "assigned";

      const result = db.prepare(`
        INSERT INTO shipments (
          customer_name,
          cargo,
          pickup_address,
          delivery_address,
          pickup_date,
          delivery_date,
          driver_id,
          notes,
          status
        )
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
        WHERE ? IS NULL OR EXISTS (
          SELECT 1 FROM drivers
          WHERE id = ? AND status = 'approved'
        )
      `).run(
        customerName,
        cargo,
        pickupAddress,
        deliveryAddress,
        pickupDate || null,
        deliveryDate || null,
        driverId,
        notes,
        status,
        driverId,
        driverId
      );

      if (Number(result.changes) === 0) {
        return json({
          message: "Please select an approved driver."
        }, 400);
      }

      return json({
        success: true,
        message: "Shipment created successfully.",
        id: Number(result.lastInsertRowid),
      }, 201);

    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to create shipment."
    }, 500);
  }
}

export async function PATCH(request: Request) {
  if (!isLocal(request)) {
    return json({ message: "Dashboard unavailable." }, 404);
  }

  if (!sameOrigin(request)) {
    return json({ message: "Request blocked." }, 403);
  }

  try {
    if (!authorized(request)) {
      return json({ message: "Please sign in as admin." }, 401);
    }

    const body = await request.json();
    const id = body?.id;
    const action = body?.action;
    const driverId = body?.driver_id ?? null;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !["assign", "cancel"].includes(action)
    ) {
      return json({ message: "Invalid request." }, 400);
    }

    const db = getShipmentDb();

    try {
      if (action === "assign") {
        if (
          driverId !== null &&
          (!Number.isSafeInteger(driverId) || driverId <= 0)
        ) {
          return json({ message: "Invalid driver." }, 400);
        }

        const status = driverId === null
          ? "unassigned"
          : "assigned";

        const result = db.prepare(`
          UPDATE shipments
          SET driver_id = ?,
              status = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
            AND status IN ('unassigned', 'assigned')
            AND (
              ? IS NULL OR EXISTS (
                SELECT 1 FROM drivers
                WHERE id = ? AND status = 'approved'
              )
            )
        `).run(
          driverId,
          status,
          id,
          driverId,
          driverId
        );

        if (Number(result.changes) === 0) {
          return json({
            message: "Shipment cannot be reassigned or driver is unavailable."
          }, 409);
        }

        return json({
          success: true,
          message: "Shipment assignment updated.",
        });
      }

      const result = db.prepare(`
        UPDATE shipments
        SET status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND status IN ('unassigned', 'assigned')
      `).run(id);

      if (Number(result.changes) === 0) {
        return json({
          message: "This shipment cannot be cancelled."
        }, 409);
      }

      return json({
        success: true,
        message: "Shipment cancelled.",
      });

    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to update shipment."
    }, 500);
  }
}