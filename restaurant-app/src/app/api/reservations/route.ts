import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

import { getDatabase } from "@/lib/db";
import { auth } from "@/auth";

const reservationSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),

  email: z.string().trim().email("Enter a valid email"),

  phone: z.string().trim().min(6, "Enter a valid phone number").max(30),

  partySize: z.coerce.number().int().min(1).max(20),

  date: z.string().trim().min(1, "Date is required"),

  time: z.string().trim().min(1, "Time is required"),

  notes: z.string().trim().max(500).optional().default(""),
});

/* ============================================================
   POST — CREATE RESERVATION
============================================================ */

export async function POST(req: NextRequest) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid JSON body",
      },
      {
        status: 400,
      }
    );
  }

  const parsed = reservationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Invalid input",
      },
      {
        status: 400,
      }
    );
  }

  const {
    name,
    email,
    phone,
    partySize,
    date,
    time,
    notes,
  } = parsed.data;

  const session = await auth();
  const accountEmail = session?.user?.email ?? email;

  const reservation = {
    id: crypto.randomUUID(),
    name,
    email,
    userEmail: accountEmail,
    phone,
    partySize,
    date,
    time,
    notes,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
  };

  try {
    const db = await getDatabase();

    await db
      .collection("reservations")
      .insertOne(reservation);

    return NextResponse.json(
      {
        reservation,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Unable to save reservation:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to save your reservation. Please try again.",
      },
      {
        status: 500,
      }
    );
  }
}

/* ============================================================
   GET — VIEW RECENT RESERVATIONS
============================================================ */

export async function GET(req: NextRequest) {
  const session = await auth();
  const requestedEmail =
    req.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  const email =
    session?.user?.email?.toLowerCase() || requestedEmail;

  if (!email) {
    return NextResponse.json(
      { error: "Sign in to view your reservations." },
      { status: 401 }
    );
  }

  try {
    const db = await getDatabase();

    const reservations = await db
      .collection("reservations")
      .find(
        {
          $or: [
            { userEmail: email },
            { email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
          ],
        },
        { projection: { _id: 0 } }
      )
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      reservations,
    });
  } catch (error) {
    console.error(
      "Unable to load reservations:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to load reservations.",
      },
      {
        status: 500,
      }
    );
  }
}