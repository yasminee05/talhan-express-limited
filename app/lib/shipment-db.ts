import { getDriverDb } from "./driver-db";

export function getShipmentDb() {
  const db = getDriverDb();

  try {
    db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS shipments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        cargo TEXT NOT NULL,
        pickup_address TEXT NOT NULL,
        delivery_address TEXT NOT NULL,
        pickup_date TEXT,
        delivery_date TEXT,
        driver_id INTEGER,
        notes TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'unassigned'
          CHECK (
            status IN (
              'unassigned',
              'assigned',
              'picked_up',
              'in_transit',
              'delivered',
              'cancelled'
            )
          ),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (driver_id) REFERENCES drivers(id)
      );

      CREATE INDEX IF NOT EXISTS idx_shipments_driver
      ON shipments(driver_id);

      CREATE INDEX IF NOT EXISTS idx_shipments_status
      ON shipments(status);
    `);

    return db;

  } catch (error) {
    db.close();
    throw error;
  }
}