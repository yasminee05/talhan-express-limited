import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomBytes, scrypt } from "node:crypto";

export function getDriverDb() {
  const directory = path.join(process.cwd(), ".driver-data");

  mkdirSync(directory, { recursive: true });

  const db = new DatabaseSync(
    path.join(directory, "drivers.db")
  );

  db.exec(`
    CREATE TABLE IF NOT EXISTS drivers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return db;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");

  const hash = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 256 * 1024 * 1024,
    }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });

  return `${salt}:${hash.toString("hex")}`;
}