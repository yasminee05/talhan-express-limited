"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function DriverSignup() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    const data = Object.fromEntries(
      new FormData(e.currentTarget)
    );

    try {
      const response = await fetch("/api/driver/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      setSuccess(response.ok);
      setMessage(result.message || "Unable to register.");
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
          Driver Registration
        </h1>

        <p className="text-gray-500 text-sm mt-2 mb-6">
          Create your Talhan Express driver account.
        </p>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            name="name"
            placeholder="Full name"
            autoComplete="name"
            className={inputStyle}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            autoComplete="email"
            className={inputStyle}
            required
          />

          <input
            name="phone"
            type="tel"
            placeholder="Phone number"
            autoComplete="tel"
            className={inputStyle}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password (minimum 12 characters)"
            autoComplete="new-password"
            minLength={12}
            className={inputStyle}
            required
          />

          <button
            type="submit"
            disabled={loading || success}
            className="w-full bg-red-700 hover:bg-red-800 text-white font-semibold rounded-lg p-3 disabled:opacity-50"
          >
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        {message && (
          <p role="status" className={`mt-4 text-sm ${
            success ? "text-green-700" : "text-red-700"
          }`}>
            {message}
          </p>
        )}

        <p className="text-xs text-gray-500 text-center mt-5">
          All driver accounts require administrator approval.
        </p>

        <p className="text-sm text-center mt-5 text-gray-600">
          Already registered?{" "}
          <Link href="/driver/login" className="text-red-700 font-semibold">
            Sign in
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