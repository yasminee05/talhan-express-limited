import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createHash } from "node:crypto";
import { getDriverDb } from "../../lib/driver-db";
import ProfilePhoto from "./ProfilePhoto";

type Driver = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
};

async function getCurrentDriver() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("driver_session")?.value;

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const hash = createHash("sha256")
    .update(token)
    .digest("hex");

  const db = getDriverDb();

  try {
    const sessionsExist = db.prepare(`
      SELECT name FROM sqlite_master
      WHERE type = 'table' AND name = 'driver_sessions'
    `).get();

    if (!sessionsExist) return null;

    const driver = db.prepare(`
      SELECT d.id, d.name, d.email, d.phone, d.status
      FROM drivers d
      JOIN driver_sessions s ON d.id = s.driver_id
      WHERE s.token_hash = ?
        AND s.expires_at > ?
        AND d.status = 'approved'
    `).get(hash, Date.now()) as Driver | undefined;

    return driver ?? null;

  } finally {
    db.close();
  }
}

async function logout() {
  "use server";

  const cookieStore = await cookies();
  const token = cookieStore.get("driver_session")?.value;

  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    const db = getDriverDb();

    try {
      const sessionsExist = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type = 'table' AND name = 'driver_sessions'
      `).get();

      if (sessionsExist) {
        db.prepare(`
          DELETE FROM driver_sessions
          WHERE token_hash = ?
        `).run(hash);
      }
    } finally {
      db.close();
    }
  }

  cookieStore.set("driver_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  redirect("/driver/login");
}

async function DriverDashboardContent() {
  const driver = await getCurrentDriver();

  if (!driver) {
    redirect("/driver/login");
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white">

      <header className="border-b border-neutral-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-5">

          <div className="flex items-center gap-4">
            <img
              src="/images/logo.png"
              alt="Talhan Express"
              className="h-14 bg-white rounded"
            />

            <span className="font-semibold hidden sm:block">
              Driver Portal
            </span>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="bg-red-700 hover:bg-red-800 px-5 py-2 rounded-lg text-sm font-semibold"
            >
              Sign Out
            </button>
          </form>

        </div>
      </header>

      <section className="max-w-7xl mx-auto p-6">

        <div className="mt-6 mb-8 flex flex-col md:flex-row items-start md:items-center gap-8 bg-neutral-900 border border-neutral-800 rounded-xl p-6">

          <ProfilePhoto name={driver.name} />

          <div>

            <p className="text-gray-400 text-sm">
              Talhan Express Limited
            </p>

            <h1 className="text-3xl font-bold mt-2">
              Welcome, {driver.name}
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              Driver ID: TEL-{String(driver.id).padStart(4, "0")}
            </p>

            <div className="mt-4">
              <span className="bg-green-950 text-green-400 rounded-full px-3 py-1 text-xs">
                Approved Driver
              </span>
            </div>

          </div>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 md:col-span-2">

            <h2 className="text-xl font-semibold mb-5">
              Assigned Shipments
            </h2>

            <div className="border border-dashed border-neutral-700 rounded-lg py-12 px-4 text-center">

              <p className="font-medium">
                Shipment assignments
              </p>

              <p className="text-gray-400 text-sm mt-2">
                Shipment details will appear here once dispatch management is connected.
              </p>

            </div>

          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">

            <h2 className="text-xl font-semibold mb-5">
              Driver Profile
            </h2>

            <div className="space-y-5">

              <div>
                <p className="text-xs text-gray-400">Driver ID</p>
                <p className="mt-1">
                  TEL-{String(driver.id).padStart(4, "0")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="mt-1">{driver.name}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="mt-1 break-all">{driver.email}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="mt-1">{driver.phone}</p>
              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}

export default function DriverDashboard() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        Loading driver dashboard...
      </main>
    }>
      <DriverDashboardContent />
    </Suspense>
  );
}