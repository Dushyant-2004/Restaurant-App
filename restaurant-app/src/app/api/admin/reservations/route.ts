import { NextResponse } from "next/server";
import { auth, ADMIN_EMAIL } from "@/auth";
import { getDatabase } from "@/lib/db";

async function requireAdmin() {
  const session = await auth();

  if (session?.user?.email !== ADMIN_EMAIL) {
    return null;
  }

  return session;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const db = await getDatabase();
    const reservations = await db
      .collection("reservations")
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({ reservations });
  } catch {
    return NextResponse.json(
      { error: "Unable to load reservations." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await request.json();

  if (typeof body.id !== "string" || body.status !== "confirmed") {
    return NextResponse.json({ error: "Invalid confirmation request." }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const result = await db.collection("reservations").updateOne(
      { id: body.id },
      { $set: { status: "confirmed" } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to confirm reservation." },
      { status: 500 }
    );
  }
}