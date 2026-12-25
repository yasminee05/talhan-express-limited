import { NextResponse } from "next/server";
import { getDriverDb, hashPassword } from "../../../lib/driver-db";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const phone = String(body?.phone ?? "").trim();
    const password = String(body?.password ?? "");

    if (
      !name || name.length > 100 ||
      !phone || phone.length > 40 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length < 12 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { message: "Please enter valid registration details." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const db = getDriverDb();

    try {
      db.prepare(`
        INSERT INTO drivers
        (name, email, phone, password_hash, status)
        VALUES (?, ?, ?, ?, 'pending')
        ON CONFLICT(email) DO NOTHING
      `).run(name, email, phone, passwordHash);
    } finally {
      db.close();
    }

    return NextResponse.json({
      message: "Registration request received. Please contact your administrator for approval.",
    });

  } catch (error) {
    console.error("Driver registration error:", error);

    return NextResponse.json(
      { message: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}