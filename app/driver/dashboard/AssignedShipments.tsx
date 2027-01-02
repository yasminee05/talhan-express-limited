"use client";

import { useCallback, useEffect, useState } from "react";

type Shipment = {
  id: number;
  customer_name: string;
  cargo: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string | null;
  delivery_date: string | null;
  notes: string | null;
  status: string;
  updated_at: string | null;
};

const stages = [
  { status: "assigned", label: "Assigned" },
  { status: "picked_up", label: "Picked Up" },
  { status: "in_transit", label: "In Transit" },
  { status: "delivered", label: "Delivered" },
] as const;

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

function formatUpdatedAt(value: string | null | undefined) {
  if (!value) return null;

  // SQLite CURRENT_TIMESTAMP returns a UTC date without a timezone suffix.
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(" ", "T") + "Z"
    : value;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function ShipmentProgress({ shipment }: { shipment: Shipment }) {
  const currentIndex = stages.findIndex(
    (stage) => stage.status === shipment.status
  );
  const updatedAt = formatUpdatedAt(shipment.updated_at);

  return (
    <div className="mt-5 rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">Shipment Progress</h4>
        {updatedAt && (
          <p className="text-xs text-gray-400">
            Last updated: {updatedAt}
          </p>
        )}
      </div>

      {shipment.status === "cancelled" ? (
        <p className="text-sm text-red-400">
          This shipment has been cancelled.
        </p>
      ) : currentIndex >= 0 ? (
        <ol
          aria-label="Shipment progress"
          className="grid grid-cols-4"
        >
          {stages.map((stage, index) => {
            const complete = index < currentIndex || shipment.status === "delivered";
            const current = index === currentIndex;
            const reached = index <= currentIndex;

            return (
              <li
                key={stage.status}
                aria-current={current ? "step" : undefined}
                className="relative flex min-w-0 flex-col items-center gap-2 text-center"
              >
                {index > 0 && (
                  <div
                    aria-hidden="true"
                    className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${
                      reached ? "bg-green-600" : "bg-neutral-700"
                    }`}
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    complete
                      ? "border-green-600 bg-green-700 text-white"
                      : current
                      ? "border-red-500 bg-red-700 text-white"
                      : "border-neutral-700 bg-neutral-900 text-gray-400"
                  }`}
                >
                  {complete ? "✓" : index + 1}
                </span>

                <span
                  className={`px-0.5 text-xs leading-tight ${
                    complete
                      ? "text-green-400"
                      : current
                      ? "font-semibold text-white"
                      : "text-gray-400"
                  }`}
                >
                  {stage.label}
                  <span className="sr-only">
                    {complete ? ", reached" : current ? ", current status" : ", pending"}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-sm text-gray-400">Progress is unavailable.</p>
      )}
    </div>
  );
}

export default function AssignedShipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<"active" | "history">("active");

  const loadShipments = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await fetch("/api/driver/shipments", {
        cache: "no-store",
        signal,
      });

      const data = await response.json();

      if (signal?.aborted) return;

      if (!response.ok || !Array.isArray(data.shipments)) {
        setShipments([]);
        setLoadError(data.message || "Unable to load shipments.");
        return;
      }

      setShipments(data.shipments);
    } catch {
      if (signal?.aborted) return;
      setShipments([]);
      setLoadError("Unable to connect to the server. Please try again.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadShipments(controller.signal);
    return () => controller.abort();
  }, [loadShipments]);

  async function updateStatus(id: number, status: string) {
    if (busyId !== null || loading) return;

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

      if (response.status === 401) {
        setShipments([]);
        setLoadError(data.message || "Please sign in again.");
        return;
      }

      if (!response.ok) {
        setMessage(data.message || "Unable to update shipment.");
        if (response.status === 409) await loadShipments();
        return;
      }

      setMessage(data.message || "Shipment status updated.");
      await loadShipments();

      if (status === "delivered") {
        setTab("history");
      }
    } catch {
      setMessage("Unable to update shipment. Refresh to confirm its current status.");
    } finally {
      setBusyId(null);
    }
  }

  const activeShipments = shipments.filter((shipment) =>
    ["assigned", "picked_up", "in_transit"].includes(shipment.status)
  );

  const history = shipments.filter((shipment) =>
    ["delivered", "cancelled"].includes(shipment.status)
  );

  const visibleShipments = tab === "active" ? activeShipments : history;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
          <p className="text-xs text-gray-400">Active Shipments</p>
          <p className="mt-2 text-2xl font-bold">
            {loading || loadError ? "—" : activeShipments.length}
          </p>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
          <p className="text-xs text-gray-400">Completed Deliveries</p>
          <p className="mt-2 text-2xl font-bold text-green-400">
            {loading || loadError
              ? "—"
              : shipments.filter((shipment) => shipment.status === "delivered").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Shipment view">
          <button
            type="button"
            aria-pressed={tab === "active"}
            onClick={() => setTab("active")}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === "active" ? "bg-red-700 text-white" : "bg-neutral-800 text-gray-300"
            }`}
          >
            Active ({activeShipments.length})
          </button>

          <button
            type="button"
            aria-pressed={tab === "history"}
            onClick={() => setTab("history")}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === "history" ? "bg-red-700 text-white" : "bg-neutral-800 text-gray-300"
            }`}
          >
            History ({history.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setMessage("");
            void loadShipments();
          }}
          disabled={loading || busyId !== null}
          className="text-xs text-gray-400 hover:text-white disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh Shipments"}
        </button>
      </div>

      {message && (
        <p role="status" className="rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-gray-300">
          {message}
        </p>
      )}

      {loadError ? (
        <p role="alert" className="rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-300">
          {loadError}
        </p>
      ) : loading ? (
        <p role="status" className="text-sm text-gray-400">
          Loading shipments...
        </p>
      ) : (
        <div className="space-y-4">
          {visibleShipments.map((shipment) => (
            <article
              key={shipment.id}
              className="rounded-xl border border-neutral-800 bg-neutral-950 p-5"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div className="min-w-0 break-words">
                  <p className="text-xs text-gray-400">
                    TEL-S{String(shipment.id).padStart(4, "0")}
                  </p>

                  <h3 className="mt-2 text-lg font-semibold">
                    {shipment.customer_name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-400">
                    {shipment.cargo}
                  </p>
                </div>

                <span className={`self-start rounded-full px-3 py-1 text-xs ${statusColors[shipment.status] || ""}`}>
                  {statusLabels[shipment.status] || shipment.status}
                </span>
              </div>

              <ShipmentProgress shipment={shipment} />

              <div className="my-6 space-y-5 break-words border-l-2 border-red-700 pl-4">
                <div>
                  <p className="text-xs text-gray-400">Pickup Location</p>
                  <p className="mt-1">{shipment.pickup_address}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {shipment.pickup_date || "Not scheduled"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Delivery Location</p>
                  <p className="mt-1">{shipment.delivery_address}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {shipment.delivery_date || "Not scheduled"}
                  </p>
                </div>
              </div>

              {shipment.notes && (
                <div className="mb-5 rounded-lg bg-neutral-900 p-3">
                  <p className="text-xs text-gray-400">Dispatch Instructions</p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                    {shipment.notes}
                  </p>
                </div>
              )}

              {nextStatus[shipment.status] && (
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => {
                    if (
                      shipment.status === "in_transit" &&
                      !window.confirm("Confirm this shipment has been delivered?")
                    ) {
                      return;
                    }

                    void updateStatus(shipment.id, nextStatus[shipment.status]);
                  }}
                  className="w-full rounded-lg bg-red-700 py-3 text-sm font-semibold hover:bg-red-800 disabled:opacity-50"
                >
                  {busyId === shipment.id
                    ? "Updating..."
                    : buttonLabels[shipment.status]}
                </button>
              )}
            </article>
          ))}

          {visibleShipments.length === 0 && (
            <div className="rounded-lg border border-dashed border-neutral-700 px-4 py-10 text-center">
              <p className="font-medium">
                {tab === "active" ? "No active shipments" : "No shipment history"}
              </p>
              <p className="mt-2 text-sm text-gray-400">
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
