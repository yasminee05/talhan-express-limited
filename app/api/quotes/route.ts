import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";



const dataDirectory = join(
  process.env.LOCALAPPDATA ?? homedir(),
  "TalhanExpress"
);

const databasePath = join(dataDirectory, "quotes.sqlite");

function readField(
  data: Record<string, unknown>,
  field: string,
  maxLength: number,
  required = false
): string {
  const value = data[field];

  if (value === undefined && !required) {
    return "";
  }

  if (typeof value !== "string") {
    throw new Error(`${field} must be text.`);
  }

  const trimmed = value.trim();

  if (required && !trimmed) {
    throw new Error(`${field} is required.`);
  }

  if (trimmed.length > maxLength) {
    throw new Error(`${field} is too long.`);
  }

  return trimmed;
}

export async function POST(request: Request) {
  // Local development only.
  if (process.env.NODE_ENV !== "development") {
    return Response.json(
      {
        success: false,
        message: "Quote submissions are not enabled in production.",
      },
      { status: 503 }
    );
  }

  let quote;

  try {
    const contentType = request.headers.get("content-type");

    if (!contentType?.includes("application/json")) {
      return Response.json(
        { success: false, message: "JSON data is required." },
        { status: 415 }
      );
    }

    const body = await request.text();

    if (body.length > 16000) {
      return Response.json(
        { success: false, message: "Request is too large." },
        { status: 413 }
      );
    }

    const data = JSON.parse(body);

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid request.");
    }

    quote = {
      fullName: readField(data, "fullName", 150, true),
      companyName: readField(data, "companyName", 150),
      email: readField(data, "email", 150, true),
      phone: readField(data, "phone", 150),
      pickup: readField(data, "pickup", 150, true),
      destination: readField(data, "destination", 150, true),
      freightDetails: readField(data, "freightDetails", 2000, true),
    };

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      quote.email
    );

    if (!emailValid) {
      throw new Error("Please enter a valid email address.");
    }

  } catch (error) {

    return Response.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Invalid quote request.",
      },
      { status: 400 }
    );

  }

  try {

    mkdirSync(dataDirectory, { recursive: true });

    const database = new DatabaseSync(databasePath);

    try {

      database.exec(`
        PRAGMA busy_timeout = 3000;

        CREATE TABLE IF NOT EXISTS quotes (
          id TEXT PRIMARY KEY,
          full_name TEXT NOT NULL,
          company_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          pickup TEXT NOT NULL,
          destination TEXT NOT NULL,
          freight_details TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'New',
          created_at TEXT NOT NULL
        )
      `);

      const id = randomUUID();
      const createdAt = new Date().toISOString();

      const insertQuote = database.prepare(`
        INSERT INTO quotes (
          id,
          full_name,
          company_name,
          email,
          phone,
          pickup,
          destination,
          freight_details,
          status,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insertQuote.run(
        id,
        quote.fullName,
        quote.companyName,
        quote.email,
        quote.phone,
        quote.pickup,
        quote.destination,
        quote.freightDetails,
        "New",
        createdAt
      );

      return Response.json(
        {
          success: true,
          message: "Quote request saved successfully.",
          quoteId: id,
          status: "New",
        },
        { status: 201 }
      );

    } finally {
      database.close();
    }

  } catch {

    console.error("Unable to save quote request.");

    return Response.json(
      {
        success: false,
        message: "Unable to save the quote request.",
      },
      { status: 500 }
    );

  }
}