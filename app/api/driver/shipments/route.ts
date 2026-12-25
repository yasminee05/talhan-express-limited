import { NextRequest, NextResponse, connection } from "next/server";
import { createHash } from "node:crypto";
import { getShipmentDb } from "../../../lib/shipment-db";

function json(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function getDriverId(
  request: NextRequest,
  db: ReturnType<typeof getShipmentDb>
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

export async function GET(request: NextRequest) {
  await connection();

  try {
    const db = getShipmentDb();

    try {
      const driverId = getDriverId(request, db);

      if (!driverId) {
        return json({ message: "Please sign in." }, 401);
      }

      const shipments = db.prepare(`
        SELECT
          id,
          customer_name,
          cargo,
          pickup_address,
          delivery_address,
          pickup_date,
          delivery_date,
          notes,
          status,
          created_at,
          updated_at
        FROM shipments
        WHERE driver_id = ?
        ORDER BY
          CASE
            WHEN status IN ('delivered', 'cancelled')
            THEN 1 ELSE 0
          END,
          created_at DESC,
          id DESC
        LIMIT 200
      `).all(driverId);

      return json({
        success: true,
        shipments,
      });

    } finally {
      db.close();
    }

  } catch {
    return json({
      message: "Unable to load your shipments."
    }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return json({ message: "Request blocked." }, 403);
  }

  try {
    const body = await request.json();
    const id = body?.id;
    const status = body?.status;

    const allowedTransitions: Record<string, string> = {
      picked_up: "assigned",
      in_transit: "picked_up",
      delivered: "in_transit",
    };

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof status !== "string" ||
      !Object.hasOwn(allowedTransitions, status)
    ) {
      return json({
        message: "Invalid shipment update."
      }, 400);
    }

    const db = getShipmentDb();

    try {
      const driverId = getDriverId(request, db);

      if (!driverId) {
        return json({ message: "Please sign in." }, 401);
      }

      const previousStatus = allowedTransitions[status];

      const result = db.prepare(`
        UPDATE shipments
        SET status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND driver_id = ?
          AND status = ?
      `).run(status, id, driverId, previousStatus);

      if (Number(result.changes) === 0) {
        return json({
          message: "Shipment unavailable or invalid status change."
        }, 409);
      }

      return json({
        success: true,
        message: "Shipment status updated.",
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