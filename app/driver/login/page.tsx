"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DriverLogin() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const data = Object.fromEntries(
      new FormData(e.currentTarget)
    );

    try {
      const response = await fetch("/api/driver/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        router.push("/driver/dashboard");
      } else {
        setMessage(result.message || "Unable to sign in.");
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-lg border border-gray-300 p-3 text-black outline-none focus:border-red-600";

  return (
    <main className="min-h-screen bg-neutral-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl p-8 shadow-xl">

        <img
          src="/images/logo.png"
          alt="Talhan Express Limited"
          className="h-20 object-contain mx-auto mb-6"
        />

        <h1 className="text-2xl font-bold text-black">
          Driver Login
        </h1>

        <p className="text-gray-500 text-sm mt-2 mb-6">
          Welcome back. Sign in to your driver account.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">

          <input
            name="email"
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            autoComplete="email"
            className={inputStyle}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            className={inputStyle}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-700 hover:bg-red-800 text-white font-semibold rounded-lg p-3 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        {message && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {message}
          </p>
        )}

        <p className="text-sm text-center mt-6 text-gray-600">
          Don't have an account?{" "}
          <Link
            href="/driver/signup"
            className="text-red-700 font-semibold"
          >
            Register
          </Link>
        </p>

        <Link
          href="/"
          className="block text-center text-sm text-gray-500 mt-4"
        >
          Return to homepage
        </Link>

      </div>
    </main>
  );
}