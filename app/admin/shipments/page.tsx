"use client";

import { useState, useEffect, type FormEvent } from "react";
import AdminNavigation from "../AdminNavigation";

type Driver = {
  id: number;
  name: string;
};

type Shipment = {
  id: number;
  customer_name: string;
  cargo: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string | null;
  delivery_date: string | null;
  driver_id: number | null;
  driver_name: string | null;
  notes: string;
  status: string;
};

const statusLabels: Record<string, string> = {
  unassigned: "Unassigned",
  assigned: "Assigned",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusColors: Record<string, string> = {
  unassigned: "bg-neutral-800 text-gray-300",
  assigned: "bg-blue-950 text-blue-400",
  picked_up: "bg-purple-950 text-purple-400",
  in_transit: "bg-yellow-950 text-yellow-400",
  delivered: "bg-green-950 text-green-400",
  cancelled: "bg-red-950 text-red-400",
};

const inputStyle =
  "shipment-field w-full bg-neutral-950! text-white! focus:bg-neutral-950! focus:text-white! caret-white! border border-neutral-700 rounded-lg p-3 text-sm outline-none focus:border-red-600";

export default function AdminShipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadShipments() {
    try {
      const response = await fetch("/api/admin/shipments", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        setShipments([]);
        setDrivers([]);
        setMessage(data.message || "Unable to load shipments.");
        return;
      }

      setShipments(data.shipments);
      setDrivers(data.drivers);

    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShipments();
  }, []);

  async function createShipment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/shipments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          driver_id: data.driver_id
            ? Number(data.driver_id)
            : null,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        setShipments([]);
        setDrivers([]);
      }

      setMessage(result.message);

      if (response.ok) {
        form.reset();
        setShowForm(false);
        await loadShipments();
      }

    } catch {
      setMessage("Unable to create shipment.");
    } finally {
      setBusy(false);
    }
  }

  async function updateShipment(
    id: number,
    action: string,
    driverId: number | null = null
  ) {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/shipments", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          action,
          driver_id: driverId,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setShipments([]);
        setDrivers([]);
      }

      setMessage(data.message);

      if (response.ok) {
        await loadShipments();
      }

    } catch {
      setMessage("Unable to update shipment.");
    } finally {
      setBusy(false);
    }
  }

  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = `
      TEL-S${String(shipment.id).padStart(4, "0")}
      ${shipment.customer_name}
      ${shipment.cargo}
      ${shipment.pickup_address}
      ${shipment.delivery_address}
      ${shipment.driver_name || ""}
    `.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || shipment.status === filter;

    return matchesSearch && matchesFilter;
  });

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

        <div className="flex flex-wrap justify-between items-center gap-4 mt-6 mb-8">

          <div>
            <h1 className="text-3xl font-bold">
              Shipment Management
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Create shipments and manage driver assignments.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-red-700 hover:bg-red-800 px-5 py-3 rounded-lg font-semibold text-sm"
          >
            {showForm ? "Close Form" : "+ Create Shipment"}
          </button>

        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          {[
            ["Total Shipments", shipments.length],
            ["Unassigned", shipments.filter(s => s.status === "unassigned").length],
            ["Active", shipments.filter(s =>
              ["assigned", "picked_up", "in_transit"].includes(s.status)
            ).length],
            ["Delivered", shipments.filter(s => s.status === "delivered").length],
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

        {message && (
          <p role="status" className="bg-neutral-900 border border-neutral-700 rounded-lg p-4 mb-6">
            {message}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={createShipment}
            className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 mb-8"
          >

            <h2 className="text-xl font-semibold mb-6">
              New Shipment
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Customer Name
                </span>
                <input
                  name="customer_name"
                  className={inputStyle}
                  placeholder="Company or customer"
                  maxLength={200}
                  required
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Cargo Description
                </span>
                <input
                  name="cargo"
                  className={inputStyle}
                  placeholder="Freight description"
                  maxLength={1000}
                  required
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Pickup Address
                </span>
                <input
                  name="pickup_address"
                  className={inputStyle}
                  maxLength={500}
                  required
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Delivery Address
                </span>
                <input
                  name="delivery_address"
                  className={inputStyle}
                  maxLength={500}
                  required
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Pickup Date
                </span>
                <input
                  name="pickup_date"
                  type="date"
                  className={inputStyle + " [color-scheme:dark]"}
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-gray-400">
                  Delivery Date
                </span>
                <input
                  name="delivery_date"
                  type="date"
                  className={inputStyle + " [color-scheme:dark]"}
                />
              </label>

              <label className="space-y-2 md:col-span-2">
                <span className="text-sm text-gray-400">
                  Assign Driver
                </span>

                <select name="driver_id" className={inputStyle}>
                  <option value="">Assign later</option>

                  {drivers.map(driver => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name} — TEL-{String(driver.id).padStart(4, "0")}
                    </option>
                  ))}

                </select>
              </label>

              <label className="space-y-2 md:col-span-2">
                <span className="text-sm text-gray-400">
                  Additional Instructions
                </span>

                <textarea
                  name="notes"
                  rows={3}
                  maxLength={2000}
                  className={inputStyle}
                  placeholder="Special delivery requirements..."
                />
              </label>

            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-6 bg-red-700 hover:bg-red-800 px-6 py-3 rounded-lg font-semibold text-sm disabled:opacity-50"
            >
              {busy ? "Saving..." : "Create Shipment"}
            </button>

          </form>
        )}

        <div className="flex flex-wrap gap-3 mb-6">

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search shipments..."
            aria-label="Search shipments"
            className={inputStyle + " md:w-96"}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            aria-label="Filter shipment status"
            className={inputStyle + " md:w-52"}
          >
            <option value="all">All Statuses</option>

            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}

          </select>

        </div>

        {loading ? (
          <p className="text-gray-400">Loading shipments...</p>
        ) : (
          <div className="space-y-4">

            {filteredShipments.map(shipment => (
              <article
                key={shipment.id}
                className="bg-neutral-900 border border-neutral-800 rounded-xl p-6"
              >

                <div className="flex flex-wrap justify-between items-start gap-4">

                  <div>
                    <p className="text-xs text-gray-400">
                      TEL-S{String(shipment.id).padStart(4, "0")}
                    </p>

                    <h2 className="text-xl font-semibold mt-2">
                      {shipment.customer_name}
                    </h2>

                    <p className="text-sm text-gray-400 mt-1">
                      {shipment.cargo}
                    </p>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs ${statusColors[shipment.status] || ""}`}>
                    {statusLabels[shipment.status] || shipment.status}
                  </span>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">

                  <div>
                    <p className="text-xs text-gray-400">
                      Pickup Location
                    </p>
                    <p className="mt-2">{shipment.pickup_address}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {shipment.pickup_date || "Date not scheduled"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">
                      Delivery Location
                    </p>
                    <p className="mt-2">{shipment.delivery_address}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {shipment.delivery_date || "Date not scheduled"}
                    </p>
                  </div>

                </div>

                {shipment.notes && (
                  <p className="text-sm text-gray-400 mb-5">
                    Instructions: {shipment.notes}
                  </p>
                )}

                <div className="border-t border-neutral-800 pt-4">

                  <p className="text-xs text-gray-400 mb-2">
                    Assigned Driver
                  </p>

                  {["unassigned", "assigned"].includes(shipment.status) ? (
                    <div className="flex flex-wrap gap-3">

                      <select
                        value={shipment.driver_id ?? ""}
                        disabled={busy}
                        aria-label="Assign or reassign driver"
                        onChange={e =>
                          updateShipment(
                            shipment.id,
                            "assign",
                            e.target.value
                              ? Number(e.target.value)
                              : null
                          )
                        }
                        className={inputStyle + " md:w-64"}
                      >
                        <option value="">Unassigned</option>

                        {shipment.driver_id &&
                          !drivers.some(d => d.id === shipment.driver_id) && (
                            <option value={shipment.driver_id}>
                              {shipment.driver_name || "Unavailable driver"}
                            </option>
                          )}

                        {drivers.map(driver => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name}
                          </option>
                        ))}

                      </select>

                      <button
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm("Cancel this shipment?")) {
                            updateShipment(shipment.id, "cancel");
                          }
                        }}
                        className="border border-red-800 text-red-400 px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                      >
                        Cancel Shipment
                      </button>

                    </div>
                  ) : (
                    <p>
                      {shipment.driver_name || "No driver assigned"}
                    </p>
                  )}

                </div>

              </article>
            ))}

            {filteredShipments.length === 0 && (
              <div className="border border-dashed border-neutral-800 rounded-xl p-12 text-center">
                <p className="font-semibold">No shipments to display</p>
                <p className="text-sm text-gray-400 mt-2">
                  Create a shipment or change your search filters.
                </p>
              </div>
            )}

          </div>
        )}

      </section>
    </main>
  );
}
