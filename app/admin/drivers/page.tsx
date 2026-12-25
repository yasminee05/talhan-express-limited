"use client";

import { useState, useEffect } from "react";
import AdminNavigation from "../AdminNavigation";

type Driver = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export default function ManageDrivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [search, setSearch] = useState("");

  async function loadDrivers() {
    try {
      const response = await fetch("/api/admin/drivers", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        setDrivers([]);
        setMessage(data.message || "Unable to load drivers.");
        return;
      }

      setDrivers(data.drivers);
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDrivers();
  }, []);

  async function updateDriver(id: number, status: string) {
    setUpdating(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/drivers", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setDrivers([]);
      }

      setMessage(data.message || "Unable to update driver.");

      if (response.ok) {
        await loadDrivers();
      }
    } catch {
      setMessage("Unable to update driver.");
    } finally {
      setUpdating(false);
    }
  }

  const filteredDrivers = drivers.filter((driver) =>
    `${driver.name} ${driver.email} ${driver.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-neutral-950 text-white">

      <header className="border-b border-neutral-800 bg-neutral-900">

        <div className="max-w-7xl mx-auto px-6 py-5">

          <div className="flex items-center gap-4">

            <img
              src="/images/logo.png"
              alt="Talhan Express"
              className="h-14 bg-white rounded object-contain"
            />

            <div>
              <p className="text-xs uppercase tracking-widest text-red-400">
                Talhan Express
              </p>

              <h1 className="mt-1 text-xl font-semibold">
                Admin Dashboard
              </h1>
            </div>

          </div>

          <div className="mt-5 border-t border-neutral-800 pt-4">
            <AdminNavigation />
          </div>

        </div>

      </header>

      <section className="max-w-7xl mx-auto p-6">

        <h1 className="text-3xl font-bold mt-4">
          Driver Management
        </h1>

        <p className="text-gray-400 mt-2">
          Manage driver accounts and registration requests.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">

          {[
            ["Total Drivers", drivers.length],
            ["Pending", drivers.filter(d => d.status === "pending").length],
            ["Approved", drivers.filter(d => d.status === "approved").length],
            ["Rejected", drivers.filter(d => d.status === "rejected").length],
          ].map(([label, count]) => (
            <div
              key={label}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-5"
            >
              <p className="text-gray-400 text-sm">{label}</p>
              <p className="text-3xl font-bold mt-2">{count}</p>
            </div>
          ))}

        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search drivers..."
          aria-label="Search drivers"
          className="w-full md:w-96 bg-neutral-900! text-white! focus:bg-neutral-900! focus:text-white! caret-white! border border-neutral-700 rounded-lg p-3 mb-6"
        />

        {message && (
          <p role="status" className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 mb-6">
            {message}
          </p>
        )}

        {loading ? (
          <p className="text-gray-400">Loading drivers...</p>
        ) : (
          <div className="overflow-x-auto border border-neutral-800 rounded-xl">

            <table className="w-full text-sm text-left">

              <thead className="bg-neutral-900 text-gray-400">
                <tr>
                  <th className="p-4">Driver</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDrivers.map((driver) => (
                  <tr
                    key={driver.id}
                    className="border-t border-neutral-800"
                  >
                    <td className="p-4 font-semibold">
                      {driver.name}
                    </td>

                    <td className="p-4 text-gray-400">
                      {driver.email}
                    </td>

                    <td className="p-4 text-gray-400">
                      {driver.phone}
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full capitalize ${
                        driver.status === "approved"
                          ? "bg-green-950 text-green-400"
                          : driver.status === "pending"
                          ? "bg-yellow-950 text-yellow-400"
                          : "bg-red-950 text-red-400"
                      }`}>
                        {driver.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">

                        <button
                          onClick={() => updateDriver(driver.id, "approved")}
                          disabled={updating || driver.status === "approved"}
                          className="bg-green-700 hover:bg-green-800 px-3 py-2 rounded disabled:opacity-40"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() => updateDriver(driver.id, "rejected")}
                          disabled={updating || driver.status === "rejected"}
                          className="bg-red-700 hover:bg-red-800 px-3 py-2 rounded disabled:opacity-40"
                        >
                          Reject
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}

                {filteredDrivers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      No drivers to display.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </main>
  );
}