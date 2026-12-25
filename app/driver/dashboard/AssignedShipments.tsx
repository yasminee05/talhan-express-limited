"use client";

import { useEffect, useState } from "react";

type Shipment = {
  id: number;
  customer_name: string;
  cargo: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string | null;
  delivery_date: string | null;
  notes: string;
  status: string;
};

const statusLabels: Record<string, string> = {
  assigned: "Assigned",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusColors: Record<string, string> = {
  assigned: "bg-blue-950 text-blue-400",
  picked_up: "bg-purple-950 text-purple-400",
  in_transit: "bg-yellow-950 text-yellow-400",
  delivered: "bg-green-950 text-green-400",
  cancelled: "bg-red-950 text-red-400",
};

const nextStatus: Record<string, string> = {
  assigned: "picked_up",
  picked_up: "in_transit",
  in_transit: "delivered",
};

const buttonLabels: Record<string, string> = {
  assigned: "Confirm Pickup",
  picked_up: "Start Transit",
  in_transit: "Confirm Delivery",
};

export default function AssignedShipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("active");

  async function loadShipments() {
    setLoading(true);

    try {
      const response = await fetch("/api/driver/shipments", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        setShipments([]);
        setMessage(data.message || "Unable to load shipments.");
        return;
      }

      setShipments(data.shipments);

    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShipments();
  }, []);

  async function updateStatus(id: number, status: string) {
    setBusyId(id);
    setMessage("");

    try {
      const response = await fetch("/api/driver/shipments", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      setMessage(data.message);

      if (response.status === 401) {
        setShipments([]);
      }

      if (response.ok) {
        await loadShipments();
      }

    } catch {
      setMessage("Unable to update shipment.");
    } finally {
      setBusyId(null);
    }
  }

  const activeShipments = shipments.filter(shipment =>
    ["assigned", "picked_up", "in_transit"].includes(shipment.status)
  );

  const history = shipments.filter(shipment =>
    ["delivered", "cancelled"].includes(shipment.status)
  );

  const visibleShipments =
    tab === "active" ? activeShipments : history;

  return (
    <div className="space-y-5">

      <div className="grid grid-cols-2 gap-3">

        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-gray-400">
            Active Shipments
          </p>
          <p className="text-2xl font-bold mt-2">
            {activeShipments.length}
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-gray-400">
            Completed Deliveries
          </p>
          <p className="text-2xl font-bold mt-2 text-green-400">
            {shipments.filter(s => s.status === "delivered").length}
          </p>
        </div>

      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex gap-2">

          <button
            onClick={() => setTab("active")}
            className={`px-4 py-2 rounded-lg text-sm ${
              tab === "active"
                ? "bg-red-700 text-white"
                : "bg-neutral-800 text-gray-300"
            }`}
          >
            Active
          </button>

          <button
            onClick={() => setTab("history")}
            className={`px-4 py-2 rounded-lg text-sm ${
              tab === "history"
                ? "bg-red-700 text-white"
                : "bg-neutral-800 text-gray-300"
            }`}
          >
            History
          </button>

        </div>

        <button
          onClick={() => {
            setMessage("");
            loadShipments();
          }}
          disabled={loading || busyId !== null}
          className="text-xs text-gray-400 hover:text-white disabled:opacity-50"
        >
          Refresh Shipments
        </button>

      </div>

      {message && (
        <p role="status" className="text-sm text-gray-300 bg-neutral-950 border border-neutral-700 rounded-lg p-3">
          {message}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-400">
          Loading shipments...
        </p>
      ) : (
        <div className="space-y-4">

          {visibleShipments.map(shipment => (
            <article
              key={shipment.id}
              className="bg-neutral-950 border border-neutral-800 rounded-xl p-5"
            >

              <div className="flex flex-wrap justify-between gap-3">

                <div>
                  <p className="text-xs text-gray-400">
                    TEL-S{String(shipment.id).padStart(4, "0")}
                  </p>

                  <h3 className="text-lg font-semibold mt-2">
                    {shipment.customer_name}
                  </h3>

                  <p className="text-sm text-gray-400 mt-1">
                    {shipment.cargo}
                  </p>
                </div>

                <span className={`self-start rounded-full px-3 py-1 text-xs ${statusColors[shipment.status] || ""}`}>
                  {statusLabels[shipment.status] || shipment.status}
                </span>

              </div>

              <div className="border-l-2 border-red-700 pl-4 my-6 space-y-5">

                <div>
                  <p className="text-xs text-gray-400">
                    Pickup Location
                  </p>

                  <p className="mt-1">
                    {shipment.pickup_address}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {shipment.pickup_date || "Not scheduled"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Delivery Location
                  </p>

                  <p className="mt-1">
                    {shipment.delivery_address}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {shipment.delivery_date || "Not scheduled"}
                  </p>
                </div>

              </div>

              {shipment.notes && (
                <div className="bg-neutral-900 rounded-lg p-3 mb-5">
                  <p className="text-xs text-gray-400">
                    Dispatch Instructions
                  </p>
                  <p className="text-sm mt-2 whitespace-pre-wrap">
                    {shipment.notes}
                  </p>
                </div>
              )}

              {nextStatus[shipment.status] && (
                <button
                  disabled={busyId !== null}
                  onClick={() => {
                    if (
                      shipment.status === "in_transit" &&
                      !window.confirm("Confirm this shipment has been delivered?")
                    ) {
                      return;
                    }

                    updateStatus(
                      shipment.id,
                      nextStatus[shipment.status]
                    );
                  }}
                  className="w-full bg-red-700 hover:bg-red-800 rounded-lg py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {busyId === shipment.id
                    ? "Updating..."
                    : buttonLabels[shipment.status]}
                </button>
              )}

            </article>
          ))}

          {visibleShipments.length === 0 && (
            <div className="border border-dashed border-neutral-700 rounded-lg py-10 px-4 text-center">
              <p className="font-medium">
                {tab === "active"
                  ? "No active shipments"
                  : "No shipment history"}
              </p>
              <p className="text-gray-400 text-sm mt-2">
                {tab === "active"
                  ? "New assignments will appear here once dispatch assigns you a shipment."
                  : "Completed and cancelled shipments will appear here."}
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
}