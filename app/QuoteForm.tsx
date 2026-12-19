"use client";

import { useState, type FormEvent } from "react";

export default function QuoteForm() {
  const [preview, setPreview] = useState<
    [string, string][] | null
  >(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const details = Array.from(formData.entries()).map(
      ([key, value]): [string, string] => [key, String(value)]
    );

    setPreview(details);
  }

  const fields = [
    { name: "Full Name", type: "text", placeholder: "Your full name", required: true },
    { name: "Company Name", type: "text", placeholder: "Company name", required: false },
    { name: "Email Address", type: "email", placeholder: "Your email address", required: true },
    { name: "Phone Number", type: "tel", placeholder: "Your phone number", required: false },
    { name: "Pickup Location", type: "text", placeholder: "City, state", required: true },
    { name: "Delivery Destination", type: "text", placeholder: "City, state", required: true },
  ];

  return (
    <div className="border border-neutral-200 bg-white p-6 shadow-sm md:p-10">

      <h3 className="text-3xl font-bold tracking-tight">
        Request a Quote
      </h3>

      <p className="mt-3 text-neutral-600">
        Tell us about your shipment.
      </p>

      <form
        onSubmit={handleSubmit}
        onChange={() => setPreview(null)}
        className="mt-8 space-y-6"
      >

        <div className="grid gap-6 md:grid-cols-2">

          {fields.map((field) => (

            <label
              key={field.name}
              className="block text-sm font-semibold"
            >

              {field.name}
              {field.required && (
                <span className="text-red-700"> *</span>
              )}

              <input
                name={field.name}
                type={field.type}
                placeholder={field.placeholder}
                required={field.required}
                maxLength={150}
                className="mt-2 w-full border border-neutral-300 bg-neutral-50 px-4 py-3 font-normal outline-none transition-colors focus:border-red-700"
              />

            </label>

          ))}

        </div>

        <label className="block text-sm font-semibold">

          Freight Details
          <span className="text-red-700"> *</span>

          <textarea
            name="Freight Details"
            rows={5}
            required
            maxLength={2000}
            placeholder="Cargo type, approximate weight and shipment requirements..."
            className="mt-2 w-full resize-y border border-neutral-300 bg-neutral-50 px-4 py-3 font-normal outline-none focus:border-red-700"
          />

        </label>

        <button
          type="submit"
          className="w-full cursor-pointer bg-red-700 px-8 py-4 text-sm font-bold text-white transition-colors hover:bg-red-800"
        >
          Preview Quote Request
        </button>

        <p className="text-center text-xs text-neutral-500">
          Preview mode. Information is not sent or stored.
        </p>

      </form>

      {preview && (

        <div
          role="status"
          className="mt-8 border-l-4 border-red-700 bg-neutral-100 p-6"
        >

          <h4 className="text-lg font-bold">
            Your Request Preview
          </h4>

          <div className="mt-4 space-y-3">

            {preview
              .filter(([, value]) => value.trim())
              .map(([name, value]) => (

                <div key={name}>

                  <p className="text-xs font-semibold text-neutral-500">
                    {name}
                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm">
                    {value}
                  </p>

                </div>

              ))}

          </div>

          <p className="mt-6 text-sm font-semibold text-red-700">
            This request has not been submitted.
            Email delivery is not configured yet.
          </p>

        </div>

      )}

    </div>
  );
}