"use client";

import { useState, type FormEvent } from "react";

export default function QuoteForm() {
  const [loading, setLoading] = useState(false);
  const [quoteId, setQuoteId] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    setLoading(true);
    setError("");
    setQuoteId("");

    const quote = {
      fullName: String(formData.get("fullName") ?? ""),
      companyName: String(formData.get("companyName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      pickup: String(formData.get("pickup") ?? ""),
      destination: String(formData.get("destination") ?? ""),
      freightDetails: String(formData.get("freightDetails") ?? ""),
    };

    try {

      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quote),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success || !result?.quoteId) {
        throw new Error(
          result?.message || "Unable to submit your quote request."
        );
      }

      form.reset();
      setQuoteId(result.quoteId);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  const fields = [
    {
      name: "fullName",
      label: "Full Name",
      type: "text",
      placeholder: "Your full name",
      required: true,
      autoComplete: "name",
    },
    {
      name: "companyName",
      label: "Company Name",
      type: "text",
      placeholder: "Company name",
      required: false,
      autoComplete: "organization",
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      placeholder: "Your email address",
      required: true,
      autoComplete: "email",
    },
    {
      name: "phone",
      label: "Phone Number",
      type: "tel",
      placeholder: "Your phone number",
      required: false,
      autoComplete: "tel",
    },
    {
      name: "pickup",
      label: "Pickup Location",
      type: "text",
      placeholder: "City, state or province",
      required: true,
      autoComplete: "off",
    },
    {
      name: "destination",
      label: "Delivery Destination",
      type: "text",
      placeholder: "City, state or province",
      required: true,
      autoComplete: "off",
    },
  ];

  return (
    <div className="border border-white/10 bg-[#131417] p-6 text-white shadow-2xl md:p-10">

      {/* FORM HEADER */}
      <h3 className="text-3xl font-light tracking-tight">
        Request a Quote
      </h3>

      <p className="mt-3 text-sm text-neutral-400">
        Tell us about your shipment.
      </p>

      <div className="mt-6 h-px w-full bg-white/10" />

      {/* QUOTE FORM */}
      <form
        onSubmit={handleSubmit}
        onReset={() => {
          setQuoteId("");
          setError("");
        }}
        aria-busy={loading}
        className="mt-8"
      >

        <fieldset disabled={loading} className="space-y-6">

          <div className="grid gap-6 md:grid-cols-2">

            {fields.map((field) => (

              <label
                key={field.name}
                className="block text-sm font-medium text-neutral-200"
              >

                {field.label}

                {field.required && (
                  <span className="text-red-500"> *</span>
                )}

                <input
                  name={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  required={field.required}
                  autoComplete={field.autoComplete}
                  maxLength={150}
                  className="mt-3 w-full border border-white/15 bg-[#1c1d21] px-4 py-3.5 text-sm font-normal text-white outline-none placeholder:text-neutral-500 focus:border-red-600 focus:bg-[#1c1d21]!"
                />

              </label>

            ))}

          </div>

          {/* FREIGHT DETAILS */}
          <label className="block text-sm font-medium text-neutral-200">

            Freight Details
            <span className="text-red-500"> *</span>

            <textarea
              name="freightDetails"
              rows={5}
              required
              maxLength={2000}
              placeholder="Cargo type, approximate weight, shipment dates and other requirements..."
              className="mt-3 w-full resize-y border border-white/15 bg-[#1c1d21] px-4 py-3.5 text-sm font-normal text-white outline-none placeholder:text-neutral-500 focus:border-red-600 focus:bg-[#1c1d21]!"
            />

          </label>

          {/* FORM BUTTONS */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <button
              type="submit"
              disabled={loading}
              className="flex-1 cursor-pointer bg-red-700 px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Submitting..."
                : "Submit Test Request"}
            </button>

            <button
              type="reset"
              disabled={loading}
              className="cursor-pointer border border-white/20 px-6 py-4 text-sm text-neutral-300 transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              Clear
            </button>

          </div>

        </fieldset>

        <p className="mt-6 text-center text-xs leading-relaxed text-neutral-500">
          Development mode. Use sample information only.
          Requests are stored locally and no email is sent.
        </p>

      </form>

      {/* SUCCESS MESSAGE */}
      {quoteId && (

        <div
          role="status"
          className="mt-8 border border-green-500/30 bg-green-500/5 p-6"
        >

          <div className="flex items-center gap-3">

            <span className="text-xl text-green-400">
              ✓
            </span>

            <h4 className="text-lg font-semibold text-green-400">
              Quote Request Saved
            </h4>

          </div>

          <p className="mt-3 text-sm leading-relaxed text-neutral-300">
            Your test request has been recorded successfully
            in the database.
          </p>

          <p className="mt-5 text-xs uppercase tracking-wider text-neutral-400">
            Request Reference
          </p>

          <p className="mt-2 break-all font-mono text-sm text-neutral-200">
            {quoteId}
          </p>

          <p className="mt-4 text-xs text-neutral-400">
            Status: New
          </p>

        </div>

      )}

      {/* ERROR MESSAGE */}
      {error && (

        <div
          role="alert"
          className="mt-8 border border-red-500/30 bg-red-500/5 p-6"
        >

          <h4 className="font-semibold text-red-400">
            Submission Failed
          </h4>

          <p className="mt-3 text-sm text-neutral-300">
            {error}
          </p>

        </div>

      )}

    </div>
  );
}