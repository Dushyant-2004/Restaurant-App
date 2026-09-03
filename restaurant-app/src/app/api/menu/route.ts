import { NextRequest, NextResponse } from "next/server";

import {
  getAllMenuItems,
  getFeaturedMenuItems,
} from "@/lib/menu";

export async function GET(req: NextRequest) {
  const featuredOnly =
    req.nextUrl.searchParams.get("featured") ===
    "true";

  try {
    const items = featuredOnly
      ? await getFeaturedMenuItems()
      : await getAllMenuItems();

    return NextResponse.json({ items });
  } catch (error) {
    console.error(
      "Unable to load menu:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to load menu.",
      },
      {
        status: 500,
      }
    );
  }
}