"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Quote = {
  id: string;
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  pickup: string;
  destination: string;
  freight_details: string;
  status: string;
  created_at: string;
};

export default function AdminPage() {
  const [keyInput, setKeyInput] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [expiresAt, setExpiresAt] = useState(0);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");

  const clearSession = useCallback((message = "") => {
    setSignedIn(false);
    setExpiresAt(0);
    setKeyInput("");
    setQuotes([]);
    setSearch("");
    setFilter("All");
    setError(message);
  }, []);

  const loadQuotes = useCallback(async (initial = false) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/quotes", { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) {
        clearSession(initial ? "" : "Your session has expired. Please sign in.");
        return;
      }
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load quotes.");
      }
      setQuotes(result.quotes);
      setExpiresAt(result.expiresAt);
      setSignedIn(true);
      setKeyInput("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load quotes.");
    } finally {
      setChecking(false);
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadQuotes(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadQuotes]);

  useEffect(() => {
    if (!signedIn || !expiresAt) return;
    const timer = window.setTimeout(
      () => clearSession("Your session has expired. Please sign in."),
      Math.max(0, expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [signedIn, expiresAt, clearSession]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: keyInput.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to sign in.");
      }
      setKeyInput("");
      await loadQuotes();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/quotes", { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to sign out. Try again.");
      clearSession();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign out.");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    setError("");
    try {
      const response = await fetch("/api/admin/quotes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (response.status === 401) {
        clearSession("Your session has expired. Please sign in.");
        return;
      }
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Update failed.");
      }
      setQuotes((previous) =>
        previous.map((quote) => quote.id === id ? { ...quote, status } : quote)
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to update request.");
    } finally {
      setUpdating("");
    }
  }

  const filteredQuotes = quotes.filter((quote) => {

    const searchText = [
      quote.full_name,
      quote.company_name,
      quote.email,
      quote.phone,
      quote.pickup,
      quote.destination,
      quote.id,
    ].join(" ").toLowerCase();

    return (
      searchText.includes(search.toLowerCase()) &&
      (filter === "All" || quote.status === filter)
    );
  });

  const newCount = quotes.filter(
    (quote) => quote.status === "New"
  ).length;

  const progressCount = quotes.filter(
    (quote) => quote.status === "In Progress"
  ).length;

  const completedCount = quotes.filter(
    (quote) => quote.status === "Completed"
  ).length;

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#101114] text-white">
        <p role="status">Checking admin session...</p>
      </main>
    );
  }

  /* ADMIN LOGIN */
  if (!signedIn) {

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#101114] px-5 text-white">

        <div className="w-full max-w-md border border-white/10 bg-[#191a1e] p-8 shadow-2xl md:p-12">

          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
            Talhan Express
          </p>

          <h1 className="mt-5 text-4xl font-light">
            Admin Access
          </h1>

          <p className="mt-3 text-sm text-neutral-400">
            Enter your development access key. Your session lasts 8 hours.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">

            <label className="block text-sm">

              Access Key

              <input
                type="password"
                required
                autoComplete="off"
                value={keyInput}
                onChange={(event) => setKeyInput(event.target.value)}
                className="mt-3 w-full border border-white/15 bg-[#131417] px-4 py-4 text-white outline-none focus:border-red-700 focus:bg-[#131417]!"
                placeholder="Enter your access key"
              />

            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer bg-red-700 px-6 py-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}

          <a
            href="/"
            className="mt-8 block text-center text-sm text-neutral-400 hover:text-white"
          >
            ← Back to Website
          </a>

        </div>

      </main>
    );
  }

  /* ADMIN DASHBOARD */
  return (
    <div className="min-h-screen bg-[#101114] text-white">

      <header className="border-b border-white/10 bg-[#17181b] px-6 py-5">

        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4">

          <div>

            <p className="text-xs uppercase tracking-widest text-red-400">
              Talhan Express
            </p>

            <h1 className="mt-1 text-xl font-semibold">
              Admin Dashboard
            </h1>

          </div>

          <div className="flex flex-wrap gap-3">

            <a
              href="/"
              className="border border-white/15 px-4 py-3 text-sm hover:bg-white/10"
            >
              View Website
            </a>

            <button
              onClick={logout}
              disabled={loading || Boolean(updating)}
              className="cursor-pointer bg-red-700 px-4 py-3 text-sm disabled:opacity-50"
            >
              Sign Out
            </button>

          </div>

        </div>

      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-10">

        <h2 className="text-3xl font-light">
          Quote Management
        </h2>

        <p className="mt-3 text-sm text-neutral-400">
          Manage your latest 100 development quote requests.
        </p>

        {/* STATISTICS */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          {[
            { label: "Total Requests", value: quotes.length },
            { label: "New Requests", value: newCount },
            { label: "In Progress", value: progressCount },
            { label: "Completed", value: completedCount },
          ].map((item) => (

            <div
              key={item.label}
              className="border border-white/10 bg-[#191a1e] p-6"
            >

              <p className="text-sm text-neutral-400">
                {item.label}
              </p>

              <p className="mt-4 text-4xl font-semibold">
                {item.value}
              </p>

            </div>

          ))}

        </div>

        {/* SEARCH AND FILTER */}
        <div className="mt-10 flex flex-wrap items-center gap-4">

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer, company or route..."
            className="min-w-0 flex-1 border border-white/10 bg-[#191a1e] px-4 py-4 text-sm text-white focus:bg-[#191a1e]!"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="border border-white/10 bg-[#191a1e] px-4 py-4 text-sm"
          >

            <option>All</option>
            <option>New</option>
            <option>In Progress</option>
            <option>Completed</option>

          </select>

          <button
            onClick={() => loadQuotes()}
            disabled={loading || Boolean(updating)}
            className="cursor-pointer bg-red-700 px-6 py-4 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>

        </div>

        {error && (
          <p role="alert" className="mt-5 text-sm text-red-400">
            {error}
          </p>
        )}

        {/* QUOTE REQUESTS TABLE */}
        <div className="mt-6 overflow-x-auto border border-white/10 bg-[#191a1e]">

          <table className="min-w-[900px] w-full text-left text-sm">

            <thead className="border-b border-white/10 bg-[#151619] text-neutral-400">

              <tr>
                <th className="p-5">Customer</th>
                <th className="p-5">Contact</th>
                <th className="p-5">Shipment Route</th>
                <th className="p-5">Freight Details</th>
                <th className="p-5">Submitted</th>
                <th className="p-5">Status</th>
              </tr>

            </thead>

            <tbody>

              {filteredQuotes.map((quote) => (

                <tr
                  key={quote.id}
                  className="border-b border-white/5 align-top hover:bg-white/5"
                >

                  <td className="p-5">

                    <p className="font-semibold">
                      {quote.full_name}
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      {quote.company_name || "—"}
                    </p>

                  </td>

                  <td className="p-5">

                    <p className="break-all text-neutral-200">
                      {quote.email}
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      {quote.phone || "—"}
                    </p>

                  </td>

                  <td className="p-5">

                    <p>{quote.pickup}</p>

                    <p className="mt-1 text-red-400">
                      ↓
                    </p>

                    <p>{quote.destination}</p>

                  </td>

                  <td className="max-w-[280px] p-5">

                    <p className="whitespace-pre-wrap break-words text-neutral-300">
                      {quote.freight_details}
                    </p>

                  </td>

                  <td className="p-5 text-neutral-400">

                    {new Date(quote.created_at).toLocaleString()}

                  </td>

                  <td className="p-5">

                    <select
                      value={quote.status}
                      disabled={updating === quote.id || loading}
                      onChange={(event) =>
                        updateStatus(quote.id, event.target.value)
                      }
                      className="border border-white/15 bg-[#131417] px-3 py-2 text-sm"
                    >

                      <option>New</option>
                      <option>In Progress</option>
                      <option>Completed</option>

                    </select>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredQuotes.length === 0 && (

            <p className="p-12 text-center text-neutral-400">
              No matching quote requests.
            </p>

          )}

        </div>

        <p className="mt-6 text-xs text-neutral-500">
          Development dashboard. Sample customer information only.
        </p>

      </main>

    </div>
  );
}